
import express from 'express';

import authenticate from '../middleware/authenticate.js';
import validate from '../middleware/validate.js';

import {
    partnerApplicationSchema
} from '../validators/auth.validator.js';

import {
    submitApplication,
    myApplication
} from '../controllers/partner.controller.js';

const router = express.Router();

// All partner application routes require login.
router.use(authenticate);

// Submit a new application.
router.post(
    '/apply',
    validate(partnerApplicationSchema),
    submitApplication
);

// Get the logged-in user's application.
router.get(
    '/my-application',
    myApplication
);

export default router;
