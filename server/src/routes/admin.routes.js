
import express from 'express';

import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';

const router = express.Router();

// Only authenticated admins can access this endpoint.
router.get(
    '/dashboard',
    authenticate,
    authorize('admin'),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: 'Welcome to the TravelNepal Admin Dashboard.',
            admin: req.user
        });
    }
);

export default router;
