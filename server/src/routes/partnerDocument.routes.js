
import express from 'express';

import { authenticate } from '../middleware/authenticate.js';
import {
    uploadPartnerDocuments
} from '../middleware/upload.js';

import {
    uploadDocuments,
    listMyDocuments,
    removeMyDocument
} from '../controllers/partnerDocument.controller.js';

const router = express.Router();

// Convert Multer errors into readable API responses.
const handleUploadError = (error, req, res, next) => {
    if (!error) {
        return next();
    }

    if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
            success: false,
            message: 'Each document must be 5 MB or smaller.'
        });
    }

    if (
        error.code === 'LIMIT_FILE_COUNT' ||
        error.code === 'LIMIT_UNEXPECTED_FILE'
    ) {
        return res.status(400).json({
            success: false,
            message: 'You can upload a maximum of 5 documents per request.'
        });
    }

    if (error.message?.includes('Unsupported document type') ||
        error.message?.includes('Only PDF')) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    return next(error);
};

// Upload partner verification documents.
router.post(
    '/documents',
    authenticate,
    uploadPartnerDocuments,
    handleUploadError,
    uploadDocuments
);

// Get the logged-in user's documents.
router.get(
    '/documents',
    authenticate,
    listMyDocuments
);

// Delete one of the logged-in user's documents.
router.delete(
    '/documents/:documentId',
    authenticate,
    removeMyDocument
);

export default router;
