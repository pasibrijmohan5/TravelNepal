
import mongoose from 'mongoose';

// ==========================================
// 1. Partner Document Schema
// ==========================================

const partnerDocumentSchema = new mongoose.Schema(
    {
        originalName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 255
        },

        storageKey: {
            type: String,
            required: true
        },

        mimeType: {
            type: String,
            required: true,
            enum: [
                'application/pdf',
                'image/jpeg',
                'image/png'
            ]
        },

        size: {
            type: Number,
            required: true,
            min: 1,
            max: 5 * 1024 * 1024
        },

        documentType: {
            type: String,
            required: true,
            enum: [
                'business_registration',
                'hotel_registration',
                'guide_license',
                'qualification_certificate',
                'ownership_document',
                'other'
            ]
        },

        uploadedAt: {
            type: Date,
            default: Date.now
        },

        verificationStatus: {
            type: String,
            enum: ['pending', 'verified', 'rejected'],
            default: 'pending'
        },

        adminRemarks: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ''
        }
    },
    {
        timestamps: false
    }
);


// ==========================================
// 2. Partner Application Schema
// ==========================================

const partnerApplicationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true
        },

        partnerType: {
            type: String,
            enum: ['agency', 'hotel_owner', 'tour_guide'],
            required: true
        },

        businessName: {
            type: String,
            trim: true,
            maxlength: 150
        },

        applicantName: {
            type: String,
            trim: true,
            required: true,
            maxlength: 100
        },

        contactEmail: {
            type: String,
            trim: true,
            lowercase: true,
            required: true,
            maxlength: 254
        },

        contactPhone: {
            type: String,
            trim: true,
            required: true,
            maxlength: 25
        },

        address: {
            type: String,
            trim: true,
            required: true,
            maxlength: 300
        },

        description: {
            type: String,
            trim: true,
            required: true,
            maxlength: 2000
        },

        registrationNumber: {
            type: String,
            trim: true,
            maxlength: 100
        },

        // ==================================
        // 3. New Secure Documents Field
        // ==================================

        documents: {
            type: [partnerDocumentSchema],
            default: []
        },

        // Retained for compatibility with existing Task 3.7 code.
        // New secure uploads should use documents instead.
        documentUrls: {
            type: [String],
            default: []
        },

        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
            index: true
        },

        adminRemarks: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ''
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },

        reviewedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);


// ==========================================
// 4. Database Index
// ==========================================

partnerApplicationSchema.index({
    status: 1,
    createdAt: -1
});


// ==========================================
// 5. Create and Export Model
// ==========================================

const PartnerApplication = mongoose.model(
    'PartnerApplication',
    partnerApplicationSchema
);

export default PartnerApplication;
