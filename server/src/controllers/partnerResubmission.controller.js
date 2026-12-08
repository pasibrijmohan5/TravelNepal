
import {
    resubmitPartnerApplication
} from '../services/partner.service.js';

export const resubmitApplication = async (req, res, next) => {
    try {
        const result = await resubmitPartnerApplication(req.user._id);

        return res.status(200).json({
            success: true,
            message: result.message,
            data: {
                applicationId: result.id,
                status: result.status
            }
        });
    } catch (error) {
        next(error);
    }
};
