
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_DAYS = 7;

const REFRESH_COOKIE_NAME = 'tn_refresh';

// ==========================================
// GENERATE ACCESS TOKEN
// ==========================================

export const generateAccessToken = (user) => {
    if (!process.env.JWT_ACCESS_SECRET) {
        throw new Error('JWT_ACCESS_SECRET is not configured');
    }

    return jwt.sign(
        {
            role: user.role
        },
        process.env.JWT_ACCESS_SECRET,
        {
            subject: user._id.toString(),
            expiresIn: ACCESS_TOKEN_EXPIRY,
            issuer: 'travelnepal-api',
            audience: 'travelnepal-client'
        }
    );
};

// ==========================================
// GENERATE REFRESH TOKEN
// ==========================================

export const generateRefreshToken = () => {
    return crypto.randomBytes(64).toString('base64url');
};

// ==========================================
// HASH REFRESH TOKEN
// ==========================================

export const hashRefreshToken = (token) => {
    return crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');
};

// ==========================================
// REFRESH TOKEN EXPIRY
// ==========================================

export const getRefreshTokenExpiry = () => {
    return new Date(
        Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000
    );
};

// ==========================================
// SET REFRESH TOKEN COOKIE
// ==========================================

export const setRefreshCookie = (res, token) => {
    res.cookie(REFRESH_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/v1/auth',
        maxAge: REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000
    });
};

// ==========================================
// CLEAR REFRESH TOKEN COOKIE
// ==========================================

export const clearRefreshCookie = (res) => {
    res.clearCookie(REFRESH_COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/v1/auth'
    });
};
