
import mongoose from 'mongoose';

import {
    uploadPartnerDocuments as savePartnerDocuments,
    getPartnerDocuments,
    deletePartnerDocument
} from '../services/document.service.js';

export const uploadDocuments = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const files = req.files || [];
        const { documentType } = req.body;

        if (files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please select at least one document.'
            });
        }

        if (!documentType) {
            return res.status(400).json({
                success: false,
                message: 'Document type is required.'
            });
        }

        const documents = await savePartnerDocuments(
            userId,
            files,
            documentType
        );

        return res.status(201).json({
            success: true,
            message: 'Documents uploaded successfully.',
            data: documents
        });
    } catch (error) {
        next(error);
    }
};

export const listMyDocuments = async (req, res, next) => {
    try {
        const documents = await getPartnerDocuments(req.user._id);

        return res.status(200).json({
            success: true,
            message: 'Your documents were retrieved successfully.',
            data: documents
        });
    } catch (error) {
        next(error);
    }
};

export const removeMyDocument = async (req, res, next) => {
    try {
        const { documentId } = req.params;

        if (!mongoose.isValidObjectId(documentId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid document ID.'
            });
        }

        await deletePartnerDocument(req.user._id, documentId);

        return res.status(200).json({
            success: true,
            message: 'Document deleted successfully.'
        });
    } catch (error) {
        next(error);
    }
};
