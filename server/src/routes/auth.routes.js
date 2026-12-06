
import express from 'express';
import { rateLimit } from 'express-rate-limit';

import {
    register,
    verifyEmail,
    login,
    refreshAccessToken,
    logout
} from '../controllers/auth.controller.js';

import validate from '../middleware/validate.js';

import {
    registerSchema,
    verifyEmailSchema,
    loginSchema
} from '../validators/auth.validator.js';


import {
    forgotPasswordController,
    resetPasswordController,
    changePasswordController,
    logoutAllDevicesController
} from '../controllers/auth.controller.js';

import {
    forgotPasswordSchema,
    resetPasswordSchema,
    changePasswordSchema
} from '../validators/auth.validator.js';


import authenticate from '../middleware/authenticate.js';
import { getCurrentUser } from '../controllers/auth.controller.js';

const router = express.Router();

// ==========================================
// RATE LIMITERS
// ==========================================

const registrationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many registration attempts. Try again later.'
    }
});

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many login attempts. Try again later.'
    }
});

// ==========================================
// REGISTRATION
// ==========================================

router.post(
    '/register',
    registrationLimiter,
    validate(registerSchema),
    register
);

// ==========================================
// EMAIL VERIFICATION
// ==========================================

router.post(
    '/verify-email',
    validate(verifyEmailSchema),
    verifyEmail
);

// ==========================================
// LOGIN
// ==========================================

router.post(
    '/login',
    loginLimiter,
    validate(loginSchema),
    login
);

// ==========================================
// REFRESH ACCESS TOKEN
// ==========================================

router.post(
    '/refresh',
    refreshAccessToken
);

// ==========================================
// LOGOUT
// ==========================================

router.post(
    '/logout',
    logout
);

const passwordResetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many password reset attempts. Try again later.'
    }
});


router.get('/me', authenticate, getCurrentUser);

router.post(
    '/forgot-password',
    passwordResetLimiter,
    validate(forgotPasswordSchema),
    forgotPasswordController
);

router.post(
    '/reset-password',
    passwordResetLimiter,
    validate(resetPasswordSchema),
    resetPasswordController
);

router.post(
    '/change-password',
    authenticate,
    validate(changePasswordSchema),
    changePasswordController
);

router.post(
    '/logout-all',
    authenticate,
    logoutAllDevicesController
);


export default router;
