
import mongoose from 'mongoose';
import Destination from '../models/Destination.js';

// ==========================================
// CONSTANTS
// ==========================================

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 10;

// ==========================================
// CUSTOM ERROR HELPER
// ==========================================

const createError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// ==========================================
// VALIDATE MONGODB OBJECT ID
// ==========================================

const validateObjectId = (id) => {
    if (!mongoose.isValidObjectId(id)) {
        throw createError('Invalid destination ID.', 400);
    }
};

// ==========================================
// NORMALIZE PAGINATION
// ==========================================

const getPagination = (page, limit) => {
    const parsedPage = Number(page) || 1;
    const parsedLimit = Number(limit) || DEFAULT_LIMIT;

    if (
        !Number.isInteger(parsedPage) ||
        parsedPage < 1
    ) {
        throw createError('Page must be a positive integer.');
    }

    if (
        !Number.isInteger(parsedLimit) ||
        parsedLimit < 1 ||
        parsedLimit > MAX_LIMIT
    ) {
        throw createError(
            `Limit must be between 1 and ${MAX_LIMIT}.`
        );
    }

    return {
        page: parsedPage,
        limit: parsedLimit,
        skip: (parsedPage - 1) * parsedLimit
    };
};

// ==========================================
// CREATE DESTINATION
// ==========================================

export const createDestination = async (
    destinationData,
    adminId
) => {
    if (!mongoose.isValidObjectId(adminId)) {
        throw createError('Invalid administrator ID.', 400);
    }

    const existingDestination = await Destination.findOne({
        slug: destinationData.slug
    });

    if (existingDestination) {
        throw createError(
            'A destination with this slug already exists.',
            409
        );
    }

    const destination = await Destination.create({
        ...destinationData,
        createdBy: adminId,
        updatedBy: null
    });

    return destination;
};

// ==========================================
// GET ALL DESTINATIONS
// ==========================================

export const getAllDestinations = async (options = {}) => {
    const {
        page = 1,
        limit = DEFAULT_LIMIT,
        category,
        province,
        district,
        difficulty,
        season,
        status = 'published',
        isFeatured,
        search,
        sort = 'newest'
    } = options;

    const pagination = getPagination(page, limit);

    const filter = {};

    // Public users see published destinations only.
    // Admin routes can explicitly request other statuses.
    if (status && status !== 'all') {
        filter.status = status;
    }

    if (category) {
        filter.category = category;
    }

    if (province) {
        filter['location.province'] = province;
    }

    if (district) {
        filter['location.district'] = district;
    }

    if (difficulty) {
        filter.difficulty = difficulty;
    }

    if (season) {
        filter.bestSeasons = season;
    }

    if (isFeatured !== undefined) {
        filter.isFeatured = isFeatured === true ||
            isFeatured === 'true';
    }

    if (search && search.trim()) {
        filter.$text = {
            $search: search.trim()
        };
    }

    const sortOptions = {
        newest: { createdAt: -1 },
        oldest: { createdAt: 1 },
        name_asc: { name: 1 },
        name_desc: { name: -1 },
        cost_low: { 'estimatedCost.minimum': 1 },
        cost_high: { 'estimatedCost.minimum': -1 },
        duration_low: { estimatedDurationDays: 1 },
        duration_high: { estimatedDurationDays: -1 }
    };

    if (!sortOptions[sort]) {
        throw createError('Invalid sorting option.');
    }

    const [destinations, total] = await Promise.all([
        Destination.find(filter)
            .sort(sortOptions[sort])
            .skip(pagination.skip)
            .limit(pagination.limit)
            .populate('createdBy', 'name email')
            .lean(),

        Destination.countDocuments(filter)
    ]);

    return {
        destinations,
        pagination: {
            total,
            page: pagination.page,
            limit: pagination.limit,
            totalPages: Math.ceil(total / pagination.limit),
            hasNextPage:
                pagination.page * pagination.limit < total,
            hasPreviousPage: pagination.page > 1
        }
    };
};

// ==========================================
// GET DESTINATION BY ID
// ==========================================

export const getDestinationById = async (
    destinationId,
    options = {}
) => {
    validateObjectId(destinationId);

    const filter = {
        _id: destinationId
    };

    if (!options.includeUnpublished) {
        filter.status = 'published';
    }

    const destination = await Destination.findOne(filter)
        .populate('createdBy', 'name')
        .populate('updatedBy', 'name')
        .lean();

    if (!destination) {
        throw createError('Destination not found.', 404);
    }

    return destination;
};

// ==========================================
// GET DESTINATION BY SLUG
// ==========================================

export const getDestinationBySlug = async (
    slug,
    options = {}
) => {
    if (!slug || typeof slug !== 'string') {
        throw createError('A valid destination slug is required.');
    }

    const filter = {
        slug: slug.trim().toLowerCase()
    };

    if (!options.includeUnpublished) {
        filter.status = 'published';
    }

    const destination = await Destination.findOne(filter)
        .populate('createdBy', 'name')
        .lean();

    if (!destination) {
        throw createError('Destination not found.', 404);
    }

    return destination;
};

// ==========================================
// UPDATE DESTINATION
// ==========================================

export const updateDestination = async (
    destinationId,
    updateData,
    adminId
) => {
    validateObjectId(destinationId);

    if (!mongoose.isValidObjectId(adminId)) {
        throw createError('Invalid administrator ID.', 400);
    }

    const destination = await Destination.findById(destinationId);

    if (!destination) {
        throw createError('Destination not found.', 404);
    }

    if (updateData.slug) {
        const existingSlug = await Destination.findOne({
            slug: updateData.slug,
            _id: { $ne: destinationId }
        });

        if (existingSlug) {
            throw createError(
                'Another destination already uses this slug.',
                409
            );
        }
    }

    // Only update fields supplied by the validated request.
    const allowedFields = [
        'name',
        'slug',
        'shortDescription',
        'description',
        'category',
        'location',
        'activities',
        'highlights',
        'tags',
        'bestSeasons',
        'difficulty',
        'estimatedDurationDays',
        'estimatedCost',
        'altitudeMeters',
        'images',
        'status',
        'isFeatured'
    ];

    for (const field of allowedFields) {
        if (
            Object.prototype.hasOwnProperty.call(
                updateData,
                field
            )
        ) {
            destination.set(field, updateData[field]);
        }
    }

    destination.updatedBy = adminId;

    await destination.save();

    return destination;
};

// ==========================================
// DELETE DESTINATION
// ==========================================

export const deleteDestination = async (destinationId) => {
    validateObjectId(destinationId);

    const destination = await Destination.findByIdAndDelete(
        destinationId
    );

    if (!destination) {
        throw createError('Destination not found.', 404);
    }

    return {
        id: destination._id,
        message: 'Destination deleted successfully.'
    };
};

// ==========================================
// GET FEATURED DESTINATIONS
// ==========================================

export const getFeaturedDestinations = async (
    limit = 6
) => {
    const parsedLimit = Number(limit);

    if (
        !Number.isInteger(parsedLimit) ||
        parsedLimit < 1 ||
        parsedLimit > 20
    ) {
        throw createError(
            'Featured destination limit must be between 1 and 20.'
        );
    }

    return Destination.find({
        status: 'published',
        isFeatured: true
    })
        .sort({ createdAt: -1 })
        .limit(parsedLimit)
        .lean();
};

// ==========================================
// SEARCH DESTINATIONS
// ==========================================

export const searchDestinations = async (
    keyword,
    options = {}
) => {
    if (
        !keyword ||
        typeof keyword !== 'string' ||
        keyword.trim().length < 2
    ) {
        throw createError(
            'Search keyword must contain at least 2 characters.'
        );
    }

    const pagination = getPagination(
        options.page,
        options.limit
    );

    const filter = {
        status: 'published',
        $text: {
            $search: keyword.trim()
        }
    };

    const [destinations, total] = await Promise.all([
        Destination.find(filter)
            .sort({ score: { $meta: 'textScore' } })
            .skip(pagination.skip)
            .limit(pagination.limit)
            .lean(),

        Destination.countDocuments(filter)
    ]);

    return {
        destinations,
        pagination: {
            total,
            page: pagination.page,
            limit: pagination.limit,
            totalPages: Math.ceil(total / pagination.limit)
        }
    };
};

// ==========================================
// FIND NEARBY DESTINATIONS (GIS)
// ==========================================

export const getNearbyDestinations = async ({
    longitude,
    latitude,
    maxDistance = 50000,
    limit = 10
}) => {
    const lng = Number(longitude);
    const lat = Number(latitude);
    const distance = Number(maxDistance);
    const parsedLimit = Number(limit);

    if (
        !Number.isFinite(lng) ||
        !Number.isFinite(lat) ||
        lng < -180 ||
        lng > 180 ||
        lat < -90 ||
        lat > 90
    ) {
        throw createError('Invalid longitude or latitude.');
    }

    if (
        !Number.isFinite(distance) ||
        distance < 1 ||
        distance > 500000
    ) {
        throw createError(
            'Maximum distance must be between 1 and 500000 meters.'
        );
    }

    if (
        !Number.isInteger(parsedLimit) ||
        parsedLimit < 1 ||
        parsedLimit > 50
    ) {
        throw createError(
            'Nearby destination limit must be between 1 and 50.'
        );
    }

    return Destination.find({
        status: 'published',
        location: {
            $near: {
                $geometry: {
                    type: 'Point',
                    coordinates: [lng, lat]
                },
                $maxDistance: distance
            }
        }
    })
        .limit(parsedLimit)
        .lean();
};
