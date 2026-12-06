
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const USER_ROLES = [
    'tourist',
    'admin',
    'agency',
    'hotel_owner',
    'tour_guide'
];

const USER_STATUSES = [
    'pending',
    'active',
    'suspended',
    'disabled'
];

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            minlength: 2,
            maxlength: 100
        },

        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254,
            index: true
        },

        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: 8,
            select: false
        },

        role: {
            type: String,
            enum: USER_ROLES,
            default: 'tourist',
            required: true
        },

        status: {
            type: String,
            enum: USER_STATUSES,
            default: 'pending',
            required: true
        },

        emailVerifiedAt: {
            type: Date,
            default: null
        },

        passwordChangedAt: {
            type: Date,
            default: null
        },

        lastLoginAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true,
        versionKey: false,
        toJSON: {
            transform: (doc, ret) => {
                delete ret.password;
                return ret;
            }
        }
    }
);

// Hash password before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;

    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare entered password with stored hash
userSchema.methods.comparePassword = async function (enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
