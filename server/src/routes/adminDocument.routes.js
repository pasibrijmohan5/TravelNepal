
import express from 'express';

import { authenticate } from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';

import {
    listApplicationDocuments,
    downloadApplicationDocument,
    reviewApplicationDocument
} from '../controllers/adminDocument.controller.js';

const router = express.Router();

// All routes in this file require an authenticated administrator.
router.use(authenticate, authorize('admin'));

// List documents for one partner application.
router.get(
    '/applications/:applicationId/documents',
    listApplicationDocuments
);

// Securely download one document.
router.get(
    '/applications/:applicationId/documents/:documentId/download',
    downloadApplicationDocument
);

// Verify or reject one document.
router.patch(
    '/applications/:applicationId/documents/:documentId/review',
    reviewApplicationDocument
);

export default router;
