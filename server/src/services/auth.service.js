
import crypto from 'node:crypto';
import RefreshSession from '../models/RefreshSession.js';

import {
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken,
    getRefreshTokenExpiry
} from './token.service.js';

import User from '../models/user.js';
import EmailVerificationToken from '../models/EmailVerificationToken.js';

import sendVerificationEmail from './email.service.js';

import PasswordResetToken from '../models/PasswordResetToken.js';
import sendPasswordResetEmail from './passwordResetEmail.service.js';

// ==========================================
// TOURIST REGISTRATION SERVICE
// ==========================================

const registerTourist = async ({ name, email, password }) => {

    // Check whether email already exists.
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        const error = new Error(
            'An account with this email already exists'
        );

        error.statusCode = 409;
        throw error;
    }

    // Create tourist account.
    // Public registration cannot choose another role.
    const user = await User.create({
        name,
        email,
        password,
        role: 'tourist',
        status: 'pending'
    });

    // Generate a secure random verification token.
    const rawToken = crypto.randomBytes(32).toString('hex');

    // Store only the SHA-256 hash in MongoDB.
    const tokenHash = crypto
        .createHash('sha256')
        .update(rawToken)
        .digest('hex');

    try {

        // Save verification token.
        await EmailVerificationToken.create({
            userId: user._id,
            tokenHash,
            expiresAt: new Date(Date.now() + 30 * 60 * 1000)
        });

        // Build frontend verification URL.
        const verificationUrl =
            `${process.env.CLIENT_URL}/verify-email?token=${rawToken}`;

        // Send verification email.
        await sendVerificationEmail(email, verificationUrl);

        // Return safe user information.
        return {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status
        };

    } catch (error) {

        // Clean up account and token if email setup/delivery fails.
        await EmailVerificationToken.deleteMany({
            userId: user._id
        });

        await User.deleteOne({
            _id: user._id
        });

        throw error;
    }
};

export const loginUser = async ({ email, password }) => {

    // Find user and explicitly include password hash.
    const user = await User.findOne({ email }).select('+password');

    // Use the same message for unknown email and wrong password.
    if (!user) {
        const error = new Error('Invalid email or password');
        error.statusCode = 401;
        throw error;
    }

    // Compare password with bcrypt hash.
    const passwordMatches = await user.comparePassword(password);

    if (!passwordMatches) {
        const error = new Error('Invalid email or password');
        error.statusCode = 401;
        throw error;
    }

    // Require verified email.
    if (!user.emailVerifiedAt) {
        const error = new Error('Please verify your email before logging in');
        error.statusCode = 403;
        throw error;
    }

    // Only active accounts can log in.
    if (user.status !== 'active') {
        const error = new Error('Your account is not active');
        error.statusCode = 403;
        throw error;
    }

    // Generate tokens.
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();

    // Store only the hash of the refresh token.
    const tokenHash = hashRefreshToken(refreshToken);

    const familyId = crypto.randomUUID();

    await RefreshSession.create({
        userId: user._id,
        tokenHash,
        familyId,
        expiresAt: getRefreshTokenExpiry()
    });

    // Update last login time.
    user.lastLoginAt = new Date();
    await user.save();

    return {
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
            emailVerifiedAt: user.emailVerifiedAt
        }
    };
};

export const refreshUser = async (rawRefreshToken) => {

    if (!rawRefreshToken) {
        const error = new Error('Refresh token is required');
        error.statusCode = 401;
        throw error;
    }

    const tokenHash = hashRefreshToken(rawRefreshToken);

    const existingSession = await RefreshSession.findOne({
        tokenHash
    });

    if (!existingSession) {
        const error = new Error('Invalid refresh token');
        error.statusCode = 401;
        throw error;
    }

    // Detect reuse of a previously rotated/revoked token.
    if (existingSession.revokedAt) {
        await RefreshSession.updateMany(
            {
                familyId: existingSession.familyId,
                revokedAt: null
            },
            {
                $set: { revokedAt: new Date() }
            }
        );

        const error = new Error('Refresh token reuse detected. Please log in again.');
        error.statusCode = 401;
        throw error;
    }

    if (existingSession.expiresAt <= new Date()) {
        await RefreshSession.updateOne(
            { _id: existingSession._id, revokedAt: null },
            { $set: { revokedAt: new Date() } }
        );

        const error = new Error('Refresh token has expired');
        error.statusCode = 401;
        throw error;
    }

    const user = await User.findById(existingSession.userId);

    if (!user || user.status !== 'active' || !user.emailVerifiedAt) {
        await RefreshSession.updateMany(
            {
                userId: existingSession.userId,
                revokedAt: null
            },
            {
                $set: { revokedAt: new Date() }
            }
        );

        const error = new Error('Account is not authorized');
        error.statusCode = 403;
        throw error;
    }

    const newRefreshToken = generateRefreshToken();
    const newTokenHash = hashRefreshToken(newRefreshToken);
    const now = new Date();

    // Atomically revoke the old token.
    const rotatedSession = await RefreshSession.findOneAndUpdate(
        {
            _id: existingSession._id,
            revokedAt: null,
            expiresAt: { $gt: now }
        },
        {
            $set: {
                revokedAt: now,
                replacedByTokenHash: newTokenHash
            }
        },
        {
            new: true
        }
    );

    if (!rotatedSession) {
        // Another request may have already used this token.
        await RefreshSession.updateMany(
            {
                familyId: existingSession.familyId,
                revokedAt: null
            },
            {
                $set: { revokedAt: new Date() }
            }
        );

        const error = new Error('Refresh token is no longer valid');
        error.statusCode = 401;
        throw error;
    }

    // Save the replacement token hash in the same token family.
    await RefreshSession.create({
        userId: user._id,
        tokenHash: newTokenHash,
        familyId: existingSession.familyId,
        expiresAt: getRefreshTokenExpiry()
    });

    return {
        accessToken: generateAccessToken(user),
        refreshToken: newRefreshToken,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status
        }
    };
};

// ==========================================
// LOGOUT CURRENT SESSION
// ==========================================

export const logoutUser = async (rawRefreshToken) => {

    if (!rawRefreshToken) {
        return;
    }

    const tokenHash = hashRefreshToken(rawRefreshToken);

    await RefreshSession.updateOne(
        {
            tokenHash,
            revokedAt: null
        },
        {
            $set: {
                revokedAt: new Date()
            }
        }
    );
};

const createAuthError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// ==========================================
// FORGOT PASSWORD
// ==========================================

export const forgotPassword = async ({ email }) => {
    const user = await User.findOne({ email });

    // Do not reveal whether an email is registered.
    if (!user || user.status !== 'active' || !user.emailVerifiedAt) {
        return;
    }

    const rawToken = crypto.randomBytes(32).toString('hex');

    const tokenHash = crypto
        .createHash('sha256')
        .update(rawToken)
        .digest('hex');

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await PasswordResetToken.deleteMany({
        userId: user._id,
        usedAt: null
    });

    await PasswordResetToken.create({
        userId: user._id,
        tokenHash,
        expiresAt
    });

    const resetUrl =
        `${process.env.CLIENT_URL}/reset-password?token=${rawToken}`;

    try {
        await sendPasswordResetEmail(user.email, resetUrl);
    } catch (error) {
        await PasswordResetToken.deleteOne({ tokenHash });
        throw error;
    }
};


// ==========================================
// RESET PASSWORD
// ==========================================

export const resetPassword = async ({
    token,
    password
}) => {
    const tokenHash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

    const resetRecord = await PasswordResetToken.findOne({
        tokenHash,
        usedAt: null,
        expiresAt: { $gt: new Date() }
    });

    if (!resetRecord) {
        throw createAuthError(
            'Invalid or expired password reset link.',
            400
        );
    }

    const user = await User.findById(resetRecord.userId).select('+password');

    if (!user || user.status !== 'active') {
        throw createAuthError(
            'Unable to reset password for this account.',
            400
        );
    }

    // Set the new password. Existing User pre-save middleware
    // will hash it using bcrypt.
    user.password = password;
    user.passwordChangedAt = new Date(Date.now() - 1000);

    await user.save();

    // Consume the token so it cannot be used again.
    resetRecord.usedAt = new Date();
    await resetRecord.save();

    // Revoke all refresh sessions on every device.
    await RefreshSession.updateMany(
        {
            userId: user._id,
            revokedAt: null
        },
        {
            $set: { revokedAt: new Date() }
        }
    );

    // Remove any other outstanding password reset links.
    await PasswordResetToken.deleteMany({
        userId: user._id,
        _id: { $ne: resetRecord._id }
    });

    return true;
};


// ==========================================
// CHANGE PASSWORD
// ==========================================

export const changePassword = async ({
    userId,
    currentPassword,
    newPassword
}) => {
    const user = await User.findById(userId).select('+password');

    if (!user || user.status !== 'active') {
        throw createAuthError('User account not available.', 404);
    }

    const isPasswordValid =
        await user.comparePassword(currentPassword);

    if (!isPasswordValid) {
        throw createAuthError('Current password is incorrect.', 400);
    }

    user.password = newPassword;
    user.passwordChangedAt = new Date(Date.now() - 1000);

    await user.save();

    // Sign out all devices after a password change.
    await RefreshSession.updateMany(
        {
            userId: user._id,
            revokedAt: null
        },
        {
            $set: { revokedAt: new Date() }
        }
    );

    await PasswordResetToken.deleteMany({
        userId: user._id,
        usedAt: null
    });

    return true;
};


// ==========================================
// LOGOUT FROM ALL DEVICES
// ==========================================


export const logoutAllDevices = async (userId) => {
    await RefreshSession.updateMany(
        {
            userId,
            revokedAt: null
        },
        {
            $set: { revokedAt: new Date() }
        }
    );

    // Invalidate previously issued access tokens as well.
    await User.updateOne(
        { _id: userId },
        {
            $set: {
                passwordChangedAt: new Date(Date.now() - 1000)
            }
        }
    );

    return true;
};




export default registerTourist;
