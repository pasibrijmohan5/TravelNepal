
import {
    submitPartnerApplication,
    getMyPartnerApplication,
    getPartnerApplications,
    approvePartnerApplication,
    rejectPartnerApplication
} from '../services/partner.service.js';

// ==========================================
// PARTNER: SUBMIT APPLICATION
// ==========================================

export const submitApplication = async (req, res, next) => {
    try {
        const application = await submitPartnerApplication(
            req.user._id,
            req.validatedBody
        );

        return res.status(201).json({
            success: true,
            message: 'Partner application submitted successfully.',
            application
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// PARTNER: GET MY APPLICATION
// ==========================================

export const myApplication = async (req, res, next) => {
    try {
        const application = await getMyPartnerApplication(req.user._id);

        return res.status(200).json({
            success: true,
            application
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// ADMIN: GET APPLICATIONS
// ==========================================

export const listApplications = async (req, res, next) => {
    try {
        const applications = await getPartnerApplications(
            req.query.status
        );

        return res.status(200).json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// ADMIN: APPROVE APPLICATION
// ==========================================

export const approveApplication = async (req, res, next) => {
    try {
        const application = await approvePartnerApplication(
            req.params.id,
            req.user._id,
            req.validatedBody.adminRemarks || ''
        );

        return res.status(200).json({
            success: true,
            message: 'Partner application approved successfully.',
            application
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// ADMIN: REJECT APPLICATION
// ==========================================

export const rejectApplication = async (req, res, next) => {
    try {
        const application = await rejectPartnerApplication(
            req.params.id,
            req.user._id,
            req.validatedBody.adminRemarks
        );

        return res.status(200).json({
            success: true,
            message: 'Partner application rejected.',
            application
        });

    } catch (error) {
        next(error);
    }
};
