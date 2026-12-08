
import mongoose from 'mongoose';

import User from '../models/user.js';
import PartnerApplication from '../models/PartnerApplication.js';

// ==========================================
// REQUIRED PARTNER DOCUMENT TYPES
// ==========================================

const REQUIRED_DOCUMENT_TYPES = {
    agency: ['business_registration'],
    hotel_owner: ['hotel_registration', 'ownership_document'],
    tour_guide: ['guide_license']
};

// ==========================================
// VALIDATE REQUIRED PARTNER DOCUMENTS
// ==========================================

const validateRequiredPartnerDocuments = (application) => {
    const requiredTypes = REQUIRED_DOCUMENT_TYPES[application.partnerType];

    if (!requiredTypes) {
        const error = new Error('Unsupported partner type.');
        error.statusCode = 400;
        throw error;
    }

    const documents = application.documents || [];

    const latestDocuments = requiredTypes.map((type) => {
        const matchingDocuments = documents
            .filter((document) => document.documentType === type)
            .sort(
                (a, b) =>
                    new Date(b.uploadedAt).getTime() -
                    new Date(a.uploadedAt).getTime()
            );

        return matchingDocuments[0] || null;
    });

    const hasVerifiedRequiredDocument = latestDocuments.some(
        (document) =>
            document &&
            document.verificationStatus === 'verified'
    );

    if (!hasVerifiedRequiredDocument) {
        const error = new Error(
            `Partner approval requires a verified document: ${requiredTypes.join(' or ')}.`
        );
        error.statusCode = 400;
        throw error;
    }
};

// ==========================================
// COMMON ERROR HELPER
// ==========================================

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
        throw createError(
            'Only tourist accounts can apply for partner access.',
            403
        );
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

            // Require verified documents before approval.
            validateRequiredPartnerDocuments(application);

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

            // Promote tourist to partner.
            user.role = application.partnerType;
            await user.save({ session });

            application.status = 'approved';
            application.adminRemarks = adminRemarks.trim();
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

// ==========================================
// PARTNER: RESUBMIT REJECTED APPLICATION
// ==========================================

export const resubmitPartnerApplication = async (userId) => {
    const application = await PartnerApplication.findOne({ userId });

    if (!application) {
        throw createError('Partner application not found.', 404);
    }

    if (application.status !== 'rejected') {
        throw createError(
            'Only rejected applications can be resubmitted.',
            400
        );
    }

    const requiredTypes = REQUIRED_DOCUMENT_TYPES[application.partnerType];

    if (!requiredTypes) {
        throw createError('Unsupported partner type.', 400);
    }

    const documents = application.documents || [];

    // Require a new required document uploaded after rejection.
    const hasNewRequiredDocument = documents.some((document) => {
        const isRequiredType = requiredTypes.includes(document.documentType);

        const uploadedAfterRejection =
            document.uploadedAt &&
            application.reviewedAt &&
            new Date(document.uploadedAt).getTime() >
            new Date(application.reviewedAt).getTime();

        return isRequiredType && uploadedAfterRejection;
    });

    if (!hasNewRequiredDocument) {
        throw createError(
            'Upload a corrected required document before resubmitting.',
            400
        );
    }

    application.status = 'pending';
    application.adminRemarks = '';
    application.reviewedBy = null;
    application.reviewedAt = null;

    await application.save();

    return {
        id: application._id,
        status: application.status,
        message: 'Your application has been resubmitted for review.'
    };
};
