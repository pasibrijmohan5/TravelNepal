
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Private storage directory:
// server/private_uploads/partner-documents
const UPLOAD_DIR = path.resolve(
    __dirname,
    '../../private_uploads/partner-documents'
);

// Create the directory automatically if it does not exist.
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_FILES = 5;

// Preliminary MIME type check.
// The document service must still verify the actual file signature.
const allowedMimeTypes = {
    'application/pdf': '.pdf',
    'image/jpeg': '.jpg',
    'image/png': '.png'
};

const storage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, UPLOAD_DIR);
    },

    filename: (req, file, callback) => {
        const extension = allowedMimeTypes[file.mimetype];

        if (!extension) {
            return callback(new Error('Unsupported document type.'));
        }

        // Never use the uploaded original filename for storage.
        callback(null, `${randomUUID()}${extension}`);
    }
});

const fileFilter = (req, file, callback) => {
    if (!Object.hasOwn(allowedMimeTypes, file.mimetype)) {
        return callback(
            new Error('Only PDF, JPG, JPEG, and PNG files are allowed.')
        );
    }

    callback(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: MAX_FILES
    }
});

// Use this middleware on the partner document upload route.
export const uploadPartnerDocuments = upload.array(
    'documents',
    MAX_FILES
);
