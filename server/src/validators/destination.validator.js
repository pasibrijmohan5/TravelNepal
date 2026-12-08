
import { z } from 'zod';

// ==========================================
// ENUM VALUES
// ==========================================

const destinationCategories = [
    'trekking',
    'mountain',
    'cultural',
    'nature',
    'adventure',
    'religious',
    'wildlife',
    'city',
    'lake',
    'heritage'
];

const seasons = [
    'spring',
    'summer',
    'autumn',
    'winter'
];

const difficultyLevels = [
    'easy',
    'moderate',
    'challenging',
    'extreme'
];

const destinationStatuses = [
    'draft',
    'published',
    'archived'
];

// ==========================================
// GEOJSON LOCATION VALIDATION
// ==========================================

const locationSchema = z.object({
    type: z.literal('Point').default('Point'),

    // GeoJSON order: [longitude, latitude]
    coordinates: z.tuple([
        z.number().min(-180).max(180),
        z.number().min(-90).max(90)
    ]),

    province: z.string()
        .trim()
        .min(2)
        .max(100),

    district: z.string()
        .trim()
        .min(2)
        .max(100),

    municipality: z.string()
        .trim()
        .max(150)
        .optional()
        .default(''),

    address: z.string()
        .trim()
        .max(300)
        .optional()
        .default('')
});

// ==========================================
// ESTIMATED COST VALIDATION
// ==========================================

const estimatedCostSchema = z.object({
    minimum: z.number()
        .min(0)
        .default(0),

    maximum: z.number()
        .min(0)
        .default(0),

    currency: z.enum(['NPR', 'USD'])
        .default('NPR')
}).refine(
    (data) => data.maximum >= data.minimum,
    {
        message: 'Maximum cost must be greater than or equal to minimum cost.',
        path: ['maximum']
    }
);

// ==========================================
// DESTINATION IMAGE VALIDATION
// ==========================================

const destinationImageSchema = z.object({
    url: z.string()
        .trim()
        .url('Please provide a valid image URL.'),

    publicId: z.string()
        .trim()
        .max(255)
        .nullable()
        .optional(),

    altText: z.string()
        .trim()
        .max(200)
        .optional()
        .default(''),

    isCover: z.boolean().optional().default(false)
});

// ==========================================
// CREATE DESTINATION VALIDATION
// ==========================================

export const createDestinationSchema = z.object({
    name: z.string()
        .trim()
        .min(2, 'Destination name must contain at least 2 characters.')
        .max(150),

    slug: z.string()
        .trim()
        .toLowerCase()
        .min(2)
        .max(180)
        .regex(
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
            'Slug must contain lowercase letters, numbers and hyphens only.'
        ),

    shortDescription: z.string()
        .trim()
        .min(10)
        .max(300),

    description: z.string()
        .trim()
        .min(20)
        .max(10000),

    category: z.enum(destinationCategories),

    location: locationSchema,

    activities: z.array(
        z.string().trim().min(1).max(100)
    ).max(30).optional().default([]),

    highlights: z.array(
        z.string().trim().min(1).max(200)
    ).max(30).optional().default([]),

    tags: z.array(
        z.string().trim().min(1).max(50)
    ).max(30).optional().default([]),

    bestSeasons: z.array(
        z.enum(seasons)
    ).max(4).optional().default([]),

    difficulty: z.enum(difficultyLevels)
        .optional()
        .default('easy'),

    estimatedDurationDays: z.number()
        .int()
        .min(1)
        .max(365)
        .optional()
        .default(1),

    estimatedCost: estimatedCostSchema
        .optional()
        .default({
            minimum: 0,
            maximum: 0,
            currency: 'NPR'
        }),

    altitudeMeters: z.number()
        .min(0)
        .max(9000)
        .nullable()
        .optional()
        .default(null),

    images: z.array(
        destinationImageSchema
    ).max(20).optional().default([]),

    status: z.enum(destinationStatuses)
        .optional()
        .default('draft'),

    isFeatured: z.boolean()
        .optional()
        .default(false)
});

// ==========================================
// UPDATE DESTINATION VALIDATION
// ==========================================

// All fields are optional during an update.
// If location or estimatedCost is supplied,
// its complete nested structure must be valid.

export const updateDestinationSchema =
    createDestinationSchema.partial();

// ==========================================
// EXPORT ENUMS IF NEEDED
// ==========================================

export {
    destinationCategories,
    seasons,
    difficultyLevels,
    destinationStatuses
};
