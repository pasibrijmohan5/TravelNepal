
import multer from 'multer';

const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
];

const storage = multer.memoryStorage();

const uploadDestinationImages = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 8
    },
    fileFilter: (req, file, callback) => {
        if (!allowedMimeTypes.includes(file.mimetype)) {
            return callback(
                new Error('Only JPEG, PNG and WebP images are allowed.')
            );
        }

        return callback(null, true);
    }
});

export default uploadDestinationImages;
