
import jwt from 'jsonwebtoken';
import User from '../models/user.js';

const authenticate = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (
            !authorization ||
            !authorization.startsWith('Bearer ')
        ) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required. Please provide an access token.'
            });
        }

        const token = authorization.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access token is missing.'
            });
        }

        if (!process.env.JWT_ACCESS_SECRET) {
            return res.status(500).json({
                success: false,
                message: 'Authentication configuration error.'
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_ACCESS_SECRET,
            {
                issuer: 'travelnepal-api',
                audience: 'travelnepal-client'
            }
        );

        const user = await User.findById(decoded.sub).select(
            '_id name email role status emailVerifiedAt passwordChangedAt'
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User account not found.'
            });
        }

        if (user.status !== 'active') {
            return res.status(403).json({
                success: false,
                message: 'Your account is not active.'
            });
        }

        if (!user.emailVerifiedAt) {
            return res.status(403).json({
                success: false,
                message: 'Please verify your email first.'
            });
        }

        if (
            user.passwordChangedAt &&
            decoded.iat <
            Math.floor(user.passwordChangedAt.getTime() / 1000)
        ) {
            return res.status(401).json({
                success: false,
                message: 'Password changed. Please log in again.'
            });
        }

        // Always use the current database role.
        req.user = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status
        };

        return next();

    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Access token expired. Please refresh your token.'
            });
        }

        if (
            error.name === 'JsonWebTokenError' ||
            error.name === 'NotBeforeError'
        ) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or inactive access token.'
            });
        }

        return next(error);
    }
};

export default authenticate;
