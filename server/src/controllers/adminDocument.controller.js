
import {
    getAdminDocumentList,
    getAdminDocumentFile,
    reviewPartnerDocument
} from '../services/adminDocument.service.js';

export const listApplicationDocuments = async (req, res, next) => {
    try {
        const result = await getAdminDocumentList(
            req.params.applicationId
        );

        return res.status(200).json({
            success: true,
            message: 'Application documents retrieved successfully.',
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const downloadApplicationDocument = async (req, res, next) => {
    try {
        const { applicationId, documentId } = req.params;

        const document = await getAdminDocumentFile(
            applicationId,
            documentId
        );

        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'private, no-store');
        res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'; sandbox");

        // Force download rather than rendering untrusted files in the browser.
        res.download(
            document.filePath,
            document.originalName,
            (error) => {
                if (error && !res.headersSent) {
                    next(error);
                }
            }
        );
    } catch (error) {
        next(error);
    }
};

export const reviewApplicationDocument = async (req, res, next) => {
    try {
        const { applicationId, documentId } = req.params;
        const { verificationStatus, adminRemarks = '' } = req.body;

        if (
            typeof adminRemarks !== 'string' ||
            adminRemarks.length > 500
        ) {
            return res.status(400).json({
                success: false,
                message: 'Admin remarks must be 500 characters or fewer.'
            });
        }

        if (!['verified', 'rejected'].includes(verificationStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be verified or rejected.'
            });
        }

        if (
            verificationStatus === 'rejected' &&
            adminRemarks.trim().length < 5
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a rejection reason of at least 5 characters.'
            });
        }

        const result = await reviewPartnerDocument({
            applicationId,
            documentId,
            adminRemarks: adminRemarks.trim(),
            verificationStatus
        });

        return res.status(200).json({
            success: true,
            message: `Document marked as ${verificationStatus}.`,
            data: result
        });
    } catch (error) {
        next(error);
    }
};
