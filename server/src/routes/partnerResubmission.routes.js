
import express from 'express';

import { authenticate } from '../middleware/authenticate.js';

import {
    resubmitApplication
} from '../controllers/partnerResubmission.controller.js';

const router = express.Router();

router.post(
    '/resubmit',
    authenticate,
    resubmitApplication
);

export default router;
