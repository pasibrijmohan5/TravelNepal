
import express from 'express';

import {
    getAllDestinationsController,
    getDestinationByIdController,
    getDestinationBySlugController,
    getFeaturedDestinationsController,
    searchDestinationsController,
    getNearbyDestinationsController
} from '../controllers/destination.controller.js';

const router = express.Router();

// ==========================================
// PUBLIC DESTINATION ROUTES
// ==========================================

// GET /api/v1/destinations
router.get('/', getAllDestinationsController);

// GET /api/v1/destinations/featured
router.get('/featured', getFeaturedDestinationsController);

// GET /api/v1/destinations/search
router.get('/search', searchDestinationsController);

// GET /api/v1/destinations/nearby
router.get('/nearby', getNearbyDestinationsController);

// GET /api/v1/destinations/slug/:slug
router.get('/slug/:slug', getDestinationBySlugController);

// GET /api/v1/destinations/:id
router.get('/:id', getDestinationByIdController);

export default router;
