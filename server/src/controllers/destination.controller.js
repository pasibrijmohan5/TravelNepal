
import {
    createDestination,
    getAllDestinations,
    getDestinationById,
    getDestinationBySlug,
    updateDestination,
    deleteDestination,
    getFeaturedDestinations,
    searchDestinations,
    getNearbyDestinations
} from '../services/destination.service.js';
import { getAllDestinations } from '../services/destination.service.js';
// ==========================================
// COMMON ERROR HANDLER
// ==========================================

const handleControllerError = (res, error) => {
    console.error('Destination Controller Error:', error);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
        success: false,
        message:
            statusCode === 500
                ? 'An internal server error occurred.'
                : error.message
    });
};

// ==========================================
// CREATE DESTINATION
// POST /api/v1/destinations
// ==========================================

export const createDestinationController = async (req, res) => {
    try {
        const destination = await createDestination(
            req.validatedBody,
            req.user._id
        );

        return res.status(201).json({
            success: true,
            message: 'Destination created successfully.',
            data: {
                destination
            }
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

// ==========================================
// GET ALL DESTINATIONS
// GET /api/v1/destinations
// ==========================================

export const getAllDestinationsController = async (req, res) => {
    try {
        // Public API must only return published destinations.
        const result = await getAllDestinations({
            ...req.query,
            status: 'published'
        });

        return res.status(200).json({
            success: true,
            message: 'Destinations retrieved successfully.',
            data: result
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

// ==========================================
// GET DESTINATION BY ID
// GET /api/v1/destinations/id/:id
// ==========================================

export const getDestinationByIdController = async (req, res) => {
    try {
        const destination = await getDestinationById(
            req.params.id
        );

        return res.status(200).json({
            success: true,
            message: 'Destination retrieved successfully.',
            data: {
                destination
            }
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

// ==========================================
// GET DESTINATION BY SLUG
// GET /api/v1/destinations/slug/:slug
// ==========================================

export const getDestinationBySlugController = async (req, res) => {
    try {
        const destination = await getDestinationBySlug(
            req.params.slug
        );

        return res.status(200).json({
            success: true,
            message: 'Destination retrieved successfully.',
            data: {
                destination
            }
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

// ==========================================
// UPDATE DESTINATION
// PATCH /api/v1/destinations/:id
// ==========================================

export const updateDestinationController = async (req, res) => {
    try {
        const destination = await updateDestination(
            req.params.id,
            req.validatedBody,
            req.user._id
        );

        return res.status(200).json({
            success: true,
            message: 'Destination updated successfully.',
            data: {
                destination
            }
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

// ==========================================
// DELETE DESTINATION
// DELETE /api/v1/destinations/:id
// ==========================================

export const deleteDestinationController = async (req, res) => {
    try {
        const result = await deleteDestination(
            req.params.id
        );

        return res.status(200).json({
            success: true,
            message: result.message,
            data: {
                id: result.id
            }
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

// ==========================================
// GET FEATURED DESTINATIONS
// GET /api/v1/destinations/featured
// ==========================================

export const getFeaturedDestinationsController = async (req, res) => {
    try {
        const destinations = await getFeaturedDestinations(
            req.query.limit || 6
        );

        return res.status(200).json({
            success: true,
            message: 'Featured destinations retrieved successfully.',
            data: {
                destinations
            }
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

// ==========================================
// SEARCH DESTINATIONS
// GET /api/v1/destinations/search
// ==========================================

export const searchDestinationsController = async (req, res) => {
    try {
        const result = await searchDestinations(
            req.query.q,
            {
                page: req.query.page,
                limit: req.query.limit
            }
        );

        return res.status(200).json({
            success: true,
            message: 'Destination search completed successfully.',
            data: result
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

// ==========================================
// FIND NEARBY DESTINATIONS
// GET /api/v1/destinations/nearby
// ==========================================

export const getNearbyDestinationsController = async (req, res) => {
    try {
        const {
            longitude,
            latitude,
            maxDistance,
            limit
        } = req.query;

        const destinations = await getNearbyDestinations({
            longitude,
            latitude,
            maxDistance,
            limit
        });

        return res.status(200).json({
            success: true,
            message: 'Nearby destinations retrieved successfully.',
            data: {
                destinations
            }
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};
// ==========================================
// ADMIN: GET ALL DESTINATIONS
// GET /api/v1/admin/destinations
// ==========================================


export const getAdminDestinationsController = async (req, res) => {
    try {
        // Step 1: Define allowed destination statuses.
        const allowedStatuses = [
            'all',
            'draft',
            'published',
            'archived'
        ];

        // Step 2: Get status from the URL.
        // If no status is provided, use 'all'.
        const requestedStatus = req.query.status || 'all';

        // Step 3: Check whether the status is valid.
        if (!allowedStatuses.includes(requestedStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid destination status.'
            });
        }

        // Step 4: Retrieve destinations.
        const result = await getAllDestinations({
            ...req.query,
            status: requestedStatus
        });

        // Step 5: Send successful response.
        return res.status(200).json({
            success: true,
            message: 'Admin destinations retrieved successfully.',
            data: result
        });

    } catch (error) {
        return handleControllerError(res, error);
    }
};


// ==========================================
// ADMIN: GET DESTINATION BY ID
// GET /api/v1/admin/destinations/:id
// ==========================================

export const getAdminDestinationByIdController = async (req, res) => {
    try {
        const destination = await getDestinationById(
            req.params.id,
            { includeUnpublished: true }
        );

        return res.status(200).json({
            success: true,
            message: 'Destination retrieved successfully.',
            data: {
                destination
            }
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};