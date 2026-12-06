
import mongoose from 'mongoose';

import User from '../models/user.js';
import PartnerApplication from '../models/PartnerApplication.js';

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// ==========================================
// SUBMIT PARTNER APPLICATION
// ==========================================

export const submitPartnerApplication = async (userId, data) => {
    const user = await User.findById(userId);

    if (!user || user.status !== 'active' || !user.emailVerifiedAt) {
        throw createError('Your account is not eligible to apply.', 403);
    }

    if (user.role !== 'tourist') {
        throw createError('Only tourist accounts can apply for partner access.', 403);
    }

    const existingApplication = await PartnerApplication.findOne({
        userId
    });

    if (existingApplication) {
        throw createError(
            'You have already submitted a partner application.',
            409
        );
    }

    const application = await PartnerApplication.create({
        userId,
        ...data
    });

    return application;
};


// ==========================================
// GET MY APPLICATION
// ==========================================

export const getMyPartnerApplication = async (userId) => {
    return PartnerApplication.findOne({ userId })
        .select('-documentUrls')
        .lean();
};


// ==========================================
// ADMIN: GET APPLICATIONS
// ==========================================

export const getPartnerApplications = async (status) => {
    const filter = {};

    if (status) {
        filter.status = status;
    }

    return PartnerApplication.find(filter)
        .populate('userId', 'name email role status')
        .populate('reviewedBy', 'name email')
        .sort({ createdAt: -1 })
        .lean();
};


// ==========================================
// ADMIN: APPROVE APPLICATION
// ==========================================

export const approvePartnerApplication = async (
    applicationId,
    adminId,
    adminRemarks = ''
) => {
    if (!mongoose.isValidObjectId(applicationId)) {
        throw createError('Invalid application ID.', 400);
    }

    const session = await mongoose.startSession();

    let approvedApplication = null;

    try {
        await session.withTransaction(async () => {
            const application = await PartnerApplication.findOne({
                _id: applicationId,
                status: 'pending'
            }).session(session);

            if (!application) {
                throw createError(
                    'Application not found or already reviewed.',
                    404
                );
            }

            const user = await User.findById(application.userId)
                .session(session);

            if (!user || user.status !== 'active' || !user.emailVerifiedAt) {
                throw createError(
                    'Applicant account is not active or verified.',
                    400
                );
            }

            if (user.role !== 'tourist') {
                throw createError(
                    'Applicant does not have an eligible tourist role.',
                    409
                );
            }

            user.role = application.partnerType;
            await user.save({ session });

            application.status = 'approved';
            application.adminRemarks = adminRemarks;
            application.reviewedBy = adminId;
            application.reviewedAt = new Date();

            await application.save({ session });

            approvedApplication = application;
        });

        return approvedApplication;

    } finally {
        await session.endSession();
    }
};


// ==========================================
// ADMIN: REJECT APPLICATION
// ==========================================

export const rejectPartnerApplication = async (
    applicationId,
    adminId,
    adminRemarks
) => {
    if (!mongoose.isValidObjectId(applicationId)) {
        throw createError('Invalid application ID.', 400);
    }

    if (!adminRemarks || adminRemarks.trim().length < 5) {
        throw createError(
            'Please provide a rejection reason of at least 5 characters.',
            400
        );
    }

    const application = await PartnerApplication.findOneAndUpdate(
        {
            _id: applicationId,
            status: 'pending'
        },
        {
            $set: {
                status: 'rejected',
                adminRemarks: adminRemarks.trim(),
                reviewedBy: adminId,
                reviewedAt: new Date()
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!application) {
        throw createError(
            'Application not found or already reviewed.',
            404
        );
    }

    return application;
};
