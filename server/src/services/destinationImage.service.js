
import { fileTypeFromBuffer } from 'file-type';
import cloudinary from '../config/cloudinary.js';
import Destination from '../models/Destination.js';

const ALLOWED_EXTENSIONS = ['jpg', 'png', 'webp'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const uploadToCloudinary = (buffer, destinationId) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: `himayatra/destinations/${destinationId}`,
                resource_type: 'image',
                allowed_formats: ALLOWED_EXTENSIONS
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        stream.end(buffer);
    });
};

const deleteFromCloudinary = async (publicId) => {
    return cloudinary.uploader.destroy(publicId, {
        resource_type: 'image',
        invalidate: true
    });
};

export const uploadDestinationImages = async (
    destinationId,
    files,
    altText = ''
) => {
    const destination = await Destination.findById(destinationId);

    if (!destination) {
        const error = new Error('Destination not found.');
        error.statusCode = 404;
        throw error;
    }

    if (!files || files.length === 0) {
        const error = new Error('Please select at least one image.');
        error.statusCode = 400;
        throw error;
    }

    if (destination.images.length + files.length > 20) {
        const error = new Error(
            'A destination can have a maximum of 20 images.'
        );
        error.statusCode = 400;
        throw error;
    }

    const uploadedImages = [];

    try {
        for (const file of files) {
            if (file.size > MAX_IMAGE_SIZE) {
                throw new Error('An image exceeds the 5 MB limit.');
            }

            const detectedType = await fileTypeFromBuffer(file.buffer);

            if (
                !detectedType ||
                !ALLOWED_EXTENSIONS.includes(detectedType.ext)
            ) {
                throw new Error(
                    'An uploaded file is not a valid JPEG, PNG or WebP image.'
                );
            }

            const result = await uploadToCloudinary(
                file.buffer,
                destinationId
            );

            uploadedImages.push({
                url: result.secure_url,
                publicId: result.public_id,
                altText: String(altText).slice(0, 200),
                isCover: false
            });
        }

        const hasCover = destination.images.some(
            image => image.isCover
        );

        if (!hasCover && uploadedImages.length > 0) {
            uploadedImages[0].isCover = true;
        }

        destination.images.push(...uploadedImages);
        await destination.save();

        return destination.images;
    } catch (error) {
        // Remove files already uploaded if a later step fails.
        await Promise.allSettled(
            uploadedImages.map(image =>
                deleteFromCloudinary(image.publicId)
            )
        );

        throw error;
    }
};

export const deleteDestinationImage = async (
    destinationId,
    imageId
) => {
    const destination = await Destination.findById(destinationId);

    if (!destination) {
        const error = new Error('Destination not found.');
        error.statusCode = 404;
        throw error;
    }

    const image = destination.images.id(imageId);

    if (!image) {
        const error = new Error('Destination image not found.');
        error.statusCode = 404;
        throw error;
    }

    const publicId = image.publicId;
    const wasCover = image.isCover;

    // Delete from Cloudinary first.
    const result = await deleteFromCloudinary(publicId);

    if (!['ok', 'not found'].includes(result.result)) {
        throw new Error('Could not delete image from Cloudinary.');
    }

    image.deleteOne();

    if (wasCover && destination.images.length > 0) {
        destination.images[0].isCover = true;
    }

    await destination.save();

    return destination.images;
};

export const setDestinationCoverImage = async (
    destinationId,
    imageId
) => {
    const destination = await Destination.findById(destinationId);

    if (!destination) {
        const error = new Error('Destination not found.');
        error.statusCode = 404;
        throw error;
    }

    const selectedImage = destination.images.id(imageId);

    if (!selectedImage) {
        const error = new Error('Destination image not found.');
        error.statusCode = 404;
        throw error;
    }

    destination.images.forEach(image => {
        image.isCover = image._id.equals(selectedImage._id);
    });

    await destination.save();

    return destination.images;
};
