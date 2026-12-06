
import mongoose from 'mongoose';

const refreshSessionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },

        tokenHash: {
            type: String,
            required: true,
            unique: true
        },

        familyId: {
            type: String,
            required: true,
            index: true
        },

        expiresAt: {
            type: Date,
            required: true
        },

        revokedAt: {
            type: Date,
            default: null
        },

        replacedByTokenHash: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// MongoDB automatically removes expired session records.
// Application code must still check expiry before accepting a token.
refreshSessionSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

const RefreshSession = mongoose.model(
    'RefreshSession',
    refreshSessionSchema
);

export default RefreshSession;
