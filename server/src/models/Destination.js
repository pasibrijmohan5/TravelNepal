
import mongoose from 'mongoose';

// ==========================================
// DESTINATION IMAGE SCHEMA
// ==========================================

const destinationImageSchema = new mongoose.Schema(
    {
        url: {
            type: String,
            required: true,
            trim: true
        },

        publicId: {
            type: String,
            trim: true,
            default: null
        },

        altText: {
            type: String,
            trim: true,
            maxlength: 200,
            default: ''
        },

        isCover: {
            type: Boolean,
            default: false
        }
    },
    {
        _id: true
    }
);

// ==========================================
// GEOJSON LOCATION SCHEMA
// ==========================================

const destinationLocationSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point',
            required: true
        },

        // GeoJSON coordinate order: [longitude, latitude]
        coordinates: {
            type: [Number],
            required: true,
            validate: {
                validator: (coordinates) =>
                    Array.isArray(coordinates) &&
                    coordinates.length === 2 &&
                    Number.isFinite(coordinates[0]) &&
                    Number.isFinite(coordinates[1]) &&
                    coordinates[0] >= -180 &&
                    coordinates[0] <= 180 &&
                    coordinates[1] >= -90 &&
                    coordinates[1] <= 90,

                message:
                    'Coordinates must contain valid [longitude, latitude] values.'
            }
        },

        province: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        district: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        municipality: {
            type: String,
            trim: true,
            maxlength: 150,
            default: ''
        },

        address: {
            type: String,
            trim: true,
            maxlength: 300,
            default: ''
        }
    },
    {
        _id: false
    }
);

// ==========================================
// ESTIMATED COST SCHEMA
// ==========================================

const estimatedCostSchema = new mongoose.Schema(
    {
        minimum: {
            type: Number,
            min: 0,
            default: 0
        },

        maximum: {
            type: Number,
            min: 0,
            default: 0
        },

        currency: {
            type: String,
            enum: ['NPR', 'USD'],
            default: 'NPR'
        }
    },
    {
        _id: false
    }
);

// ==========================================
// MAIN DESTINATION SCHEMA
// ==========================================

const destinationSchema = new mongoose.Schema(
    {
        // Basic destination information
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 180
        },

        shortDescription: {
            type: String,
            required: true,
            trim: true,
            maxlength: 300
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 10000
        },

        category: {
            type: String,
            required: true,
            enum: [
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
            ]
        },

        // Geographic information
        location: {
            type: destinationLocationSchema,
            required: true
        },

        // Tourism information
        activities: {
            type: [String],
            default: []
        },

        highlights: {
            type: [String],
            default: []
        },

        tags: {
            type: [String],
            default: []
        },

        bestSeasons: {
            type: [
                {
                    type: String,
                    enum: ['spring', 'summer', 'autumn', 'winter']
                }
            ],
            default: []
        },

        difficulty: {
            type: String,
            enum: ['easy', 'moderate', 'challenging', 'extreme'],
            default: 'easy'
        },

        estimatedDurationDays: {
            type: Number,
            min: 1,
            default: 1
        },

        estimatedCost: {
            type: estimatedCostSchema,
            default: () => ({})
        },

        altitudeMeters: {
            type: Number,
            min: 0,
            default: null
        },

        // Destination images
        images: {
            type: [destinationImageSchema],
            default: []
        },

        // Publishing and administration
        status: {
            type: String,
            enum: ['draft', 'published', 'archived'],
            default: 'draft'
        },

        isFeatured: {
            type: Boolean,
            default: false
        },

        // Legacy field: retain temporarily for existing code.
        // Use status for all new destination publishing logic.
        isActive: {
            type: Boolean,
            default: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// ==========================================
// DATABASE INDEXES
// ==========================================

// Nearby destination searches using GIS.
destinationSchema.index({
    location: '2dsphere'
});

// Filter by publication status and category.
destinationSchema.index({
    status: 1,
    category: 1
});

// Filter by province and district.
destinationSchema.index({
    'location.province': 1,
    'location.district': 1
});

// Text search.
destinationSchema.index({
    name: 'text',
    shortDescription: 'text',
    description: 'text',
    tags: 'text'
});

// Recently created destinations.
destinationSchema.index({
    createdAt: -1
});

// ==========================================
// EXPORT MODEL
// ==========================================

const Destination =
    mongoose.models.Destination ||
    mongoose.model('Destination', destinationSchema);

export default Destination;
