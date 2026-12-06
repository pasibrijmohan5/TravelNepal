
import crypto from 'node:crypto';
import mongoose from 'mongoose';

import registerTourist from '../services/auth.service.js';

import User from '../models/user.js';
import EmailVerificationToken from '../models/EmailVerificationToken.js';
import {
    loginUser,
    refreshUser,
    logoutUser
} from '../services/auth.service.js';

import {
    setRefreshCookie,
    clearRefreshCookie
} from '../services/token.service.js';

import {
    forgotPassword,
    resetPassword,
    changePassword,
    logoutAllDevices
} from '../services/auth.service.js';

import { clearRefreshCookie } from '../services/token.service.js';

// ==========================================
// TOURIST REGISTRATION CONTROLLER
// ==========================================

export const register = async (req, res) => {
    try {

        const user = await registerTourist(req.validatedBody);

        return res.status(201).json({
            success: true,
            message: 'Registration successful. Please verify your email.',
            data: {
                user
            }
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists'
            });
        }

        console.error('Registration error:', error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : 'Registration failed. Please try again.'
        });
    }
};

// ==========================================
// EMAIL VERIFICATION CONTROLLER
// ==========================================

export const verifyEmail = async (req, res) => {
    const session = await mongoose.startSession();

    try {

        const { token } = req.validatedBody;

        // Hash the token received from frontend.
        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        let verifiedUser = null;

        // Use a transaction for atomic verification.
        await session.withTransaction(async () => {

            // Find an unused, unexpired verification token.
            const verificationToken =
                await EmailVerificationToken.findOne({
                    tokenHash,
                    usedAt: null,
                    expiresAt: { $gt: new Date() }
                }).session(session);

            if (!verificationToken) {
                return;
            }

            // Activate the pending user account.
            verifiedUser = await User.findOneAndUpdate(
                {
                    _id: verificationToken.userId,
                    status: 'pending',
                    emailVerifiedAt: null
                },
                {
                    $set: {
                        status: 'active',
                        emailVerifiedAt: new Date()
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!verifiedUser) {
                return;
            }

            // Mark the verification token as used.
            const consumedToken =
                await EmailVerificationToken.updateOne(
                    {
                        _id: verificationToken._id,
                        usedAt: null
                    },
                    {
                        $set: {
                            usedAt: new Date()
                        }
                    },
                    { session }
                );

            if (consumedToken.modifiedCount !== 1) {
                throw new Error('Verification token could not be consumed');
            }
        });

        if (!verifiedUser) {
            return res.status(400).json({
                success: false,
                message: 'Verification link is invalid, expired, or already used.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Email verified successfully. Your account is now active.',
            data: {
                user: {
                    id: verifiedUser._id,
                    name: verifiedUser.name,
                    email: verifiedUser.email,
                    role: verifiedUser.role,
                    status: verifiedUser.status,
                    emailVerifiedAt: verifiedUser.emailVerifiedAt
                }
            }
        });

    } catch (error) {

        console.error('Email verification error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Email verification failed. Please try again.'
        });

    } finally {
        await session.endSession();
    }
};

export const login = async (req, res) => {
    try {
        const result = await loginUser(req.validatedBody);

        // Refresh token is stored in an HttpOnly cookie.
        setRefreshCookie(res, result.refreshToken);

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                accessToken: result.accessToken,
                user: result.user
            }
        });

    } catch (error) {
        console.error('Login error:', error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : 'Login failed. Please try again.'
        });
    }
};

// ==========================================
// REFRESH ACCESS TOKEN
// ==========================================

export const refreshAccessToken = async (req, res) => {
    try {
        const oldRefreshToken = req.cookies?.tn_refresh;

        const result = await refreshUser(oldRefreshToken);

        // Replace old cookie with the rotated refresh token.
        setRefreshCookie(res, result.refreshToken);

        return res.status(200).json({
            success: true,
            message: 'Token refreshed successfully',
            data: {
                accessToken: result.accessToken,
                user: result.user
            }
        });

    } catch (error) {
        clearRefreshCookie(res);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : 'Unable to refresh authentication token'
        });
    }
};

// ==========================================
// LOGOUT CURRENT SESSION
// ==========================================

export const logout = async (req, res) => {
    try {
        const refreshToken = req.cookies?.tn_refresh;

        await logoutUser(refreshToken);

        clearRefreshCookie(res);

        return res.status(200).json({
            success: true,
            message: 'Logout successful'
        });

    } catch (error) {
        console.error('Logout error:', error.message);

        clearRefreshCookie(res);

        return res.status(500).json({
            success: false,
            message: 'Logout failed'
        });
    }
};

export const getCurrentUser = async (req, res) => {
    return res.status(200).json({
        success: true,
        message: 'User profile retrieved successfully.',
        user: req.user
    });
};

export const forgotPasswordController = async (req, res, next) => {
    try {
        await forgotPassword(req.validatedBody);

        return res.status(200).json({
            success: true,
            message: 'If an eligible account exists, a password reset link has been sent.'
        });

    } catch (error) {
        next(error);
    }
};


export const resetPasswordController = async (req, res, next) => {
    try {
        await resetPassword(req.validatedBody);

        return res.status(200).json({
            success: true,
            message: 'Password reset successfully. Please log in again.'
        });

    } catch (error) {
        next(error);
    }
};


export const changePasswordController = async (req, res, next) => {
    try {
        await changePassword({
            userId: req.user._id,
            ...req.validatedBody
        });

        clearRefreshCookie(res);

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully. Please log in again on all devices.'
        });

    } catch (error) {
        next(error);
    }
};


export const logoutAllDevicesController = async (req, res, next) => {
    try {
        await logoutAllDevices(req.user._id);

        clearRefreshCookie(res);

        return res.status(200).json({
            success: true,
            message: 'All active sessions have been revoked. Please log in again.'
        });

    } catch (error) {
        next(error);
    }
};

