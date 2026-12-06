
import mongoose from 'mongoose';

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

partnerApplicationSchema.index({
    status: 1,
    createdAt: -1
});

const PartnerApplication = mongoose.model(
    'PartnerApplication',
    partnerApplicationSchema
);

export default PartnerApplication;
