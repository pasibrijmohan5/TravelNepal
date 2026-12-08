
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';

import PartnerApplication from '../models/PartnerApplication.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const STORAGE_DIR = path.resolve(
    __dirname,
    '../../private_uploads/partner-documents'
);

const getSafeDocumentPath = (storageKey) => {
    if (
        typeof storageKey !== 'string' ||
        path.basename(storageKey) !== storageKey
    ) {
        throw new Error('Invalid document storage key.');
    }

    const absolutePath = path.resolve(STORAGE_DIR, storageKey);

    if (!absolutePath.startsWith(`${STORAGE_DIR}${path.sep}`)) {
        throw new Error('Invalid document storage path.');
    }

    return absolutePath;
};

export const getAdminDocumentList = async (applicationId) => {
    if (!mongoose.isValidObjectId(applicationId)) {
        const error = new Error('Invalid application ID.');
        error.statusCode = 400;
        throw error;
    }

    const application = await PartnerApplication.findById(applicationId)
        .select(
            'userId partnerType businessName applicantName contactEmail contactPhone status documents createdAt'
        )
        .populate('userId', 'name email');

    if (!application) {
        const error = new Error('Partner application not found.');
        error.statusCode = 404;
        throw error;
    }

    return {
        application: {
            id: application._id,
            applicant: application.userId,
            partnerType: application.partnerType,
            businessName: application.businessName,
            applicantName: application.applicantName,
            contactEmail: application.contactEmail,
            contactPhone: application.contactPhone,
            status: application.status,
            createdAt: application.createdAt
        },
        documents: application.documents.map((document) => ({
            id: document._id,
            originalName: document.originalName,
            mimeType: document.mimeType,
            size: document.size,
            documentType: document.documentType,
            uploadedAt: document.uploadedAt,
            verificationStatus: document.verificationStatus,
            adminRemarks: document.adminRemarks
        }))
    };
};

export const getAdminDocumentFile = async (
    applicationId,
    documentId
) => {
    if (
        !mongoose.isValidObjectId(applicationId) ||
        !mongoose.isValidObjectId(documentId)
    ) {
        const error = new Error('Invalid application or document ID.');
        error.statusCode = 400;
        throw error;
    }

    const application = await PartnerApplication.findById(applicationId)
        .select('documents');

    if (!application) {
        const error = new Error('Partner application not found.');
        error.statusCode = 404;
        throw error;
    }

    const document = application.documents.id(documentId);

    if (!document) {
        const error = new Error('Document not found.');
        error.statusCode = 404;
        throw error;
    }

    const filePath = getSafeDocumentPath(document.storageKey);

    try {
        await fs.promises.access(filePath, fs.constants.R_OK);
    } catch {
        const error = new Error('Stored document is unavailable.');
        error.statusCode = 404;
        throw error;
    }

    return {
        filePath,
        originalName: document.originalName,
        mimeType: document.mimeType
    };
};

export const reviewPartnerDocument = async ({
    applicationId,
    documentId,
    adminRemarks,
    verificationStatus
}) => {
    if (
        !mongoose.isValidObjectId(applicationId) ||
        !mongoose.isValidObjectId(documentId)
    ) {
        const error = new Error('Invalid application or document ID.');
        error.statusCode = 400;
        throw error;
    }

    const application = await PartnerApplication.findById(applicationId);

    if (!application) {
        const error = new Error('Partner application not found.');
        error.statusCode = 404;
        throw error;
    }

    const document = application.documents.id(documentId);

    if (!document) {
        const error = new Error('Document not found.');
        error.statusCode = 404;
        throw error;
    }

    if (!['verified', 'rejected'].includes(verificationStatus)) {
        const error = new Error('Invalid document review status.');
        error.statusCode = 400;
        throw error;
    }

    document.verificationStatus = verificationStatus;
    document.adminRemarks = adminRemarks || '';

    await application.save();

    return {
        id: document._id,
        originalName: document.originalName,
        verificationStatus: document.verificationStatus,
        adminRemarks: document.adminRemarks
    };
};
