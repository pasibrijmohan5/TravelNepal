
import express from 'express';

import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';

import {
    adminDecisionSchema,
    adminRejectionSchema
} from '../validators/auth.validator.js';

import {
    listApplications,
    approveApplication,
    rejectApplication
} from '../controllers/partner.controller.js';

const router = express.Router();

// Only authenticated administrators can access these routes.
router.use(authenticate, authorize('admin'));

// Get all applications, optionally filtered by status.
router.get('/applications', listApplications);

// Approve an application.
router.patch(
    '/applications/:id/approve',
    validate(adminDecisionSchema),
    approveApplication
);

// Reject an application.
router.patch(
    '/applications/:id/reject',
    validate(adminRejectionSchema),
    rejectApplication
);

export default router;
