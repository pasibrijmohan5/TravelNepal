
import {
    uploadDestinationImages,
    deleteDestinationImage,
    setDestinationCoverImage
} from '../services/destinationImage.service.js';

const handleError = (res, error) => {
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
        success: false,
        message: statusCode === 500
            ? 'Destination image operation failed.'
            : error.message
    });
};

export const uploadDestinationImagesController = async (req, res) => {
    try {
        const images = await uploadDestinationImages(
            req.params.id,
            req.files,
            req.body.altText || ''
        );

        return res.status(201).json({
            success: true,
            message: 'Destination images uploaded successfully.',
            data: { images }
        });
    } catch (error) {
        return handleError(res, error);
    }
};

export const deleteDestinationImageController = async (req, res) => {
    try {
        const images = await deleteDestinationImage(
            req.params.id,
            req.params.imageId
        );

        return res.status(200).json({
            success: true,
            message: 'Destination image deleted successfully.',
            data: { images }
        });
    } catch (error) {
        return handleError(res, error);
    }
};

export const setDestinationCoverImageController = async (req, res) => {
    try {
        const images = await setDestinationCoverImage(
            req.params.id,
            req.params.imageId
        );

        return res.status(200).json({
            success: true,
            message: 'Destination cover image updated successfully.',
            data: { images }
        });
    } catch (error) {
        return handleError(res, error);
    }
};
