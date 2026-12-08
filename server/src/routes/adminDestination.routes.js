
import express from 'express';

import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';

import {
    createDestinationSchema,
    updateDestinationSchema
} from '../validators/destination.validator.js';

import {
    createDestinationController,
    getAdminDestinationsController,
    getAdminDestinationByIdController,
    updateDestinationController,
    deleteDestinationController
} from '../controllers/destination.controller.js';
import uploadDestinationImages from '../middleware/destinationImageUpload.js';

import {
    uploadDestinationImagesController,
    deleteDestinationImageController,
    setDestinationCoverImageController
} from '../controllers/destinationImage.controller.js';
const router = express.Router();

// ==========================================
// ADMIN AUTHORIZATION
// ==========================================

router.use(authenticate, authorize('admin'));

// ==========================================
// ADMIN DESTINATION ROUTES
// ==========================================

// GET /api/v1/admin/destinations
router.get(
    '/',
    getAdminDestinationsController
);

// GET /api/v1/admin/destinations/:id
router.get(
    '/:id',
    getAdminDestinationByIdController
);

// POST /api/v1/admin/destinations
router.post(
    '/',
    validate(createDestinationSchema),
    createDestinationController
);

// PATCH /api/v1/admin/destinations/:id
router.patch(
    '/:id',
    validate(updateDestinationSchema),
    updateDestinationController
);

// DELETE /api/v1/admin/destinations/:id
router.delete(
    '/:id',
    deleteDestinationController
);
// Destination image management
router.post(
    '/:id/images',
    uploadDestinationImages.array('images', 8),
    uploadDestinationImagesController
);

router.delete(
    '/:id/images/:imageId',
    deleteDestinationImageController
);

router.patch(
    '/:id/images/:imageId/cover',
    setDestinationCoverImageController
);

export default router;
