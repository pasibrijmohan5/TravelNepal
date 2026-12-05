import dotenv from 'dotenv'

dotenv.config()

const requiredVariables = [
    'MONGODB_URI',
    'JWT_ACCESS_SECRET',
    'JWT_REFRESH_SECRET',
]

const missingVariables = requiredVariables.filter(
    (key) => !process.env[key] || !process.env[key].trim()
)

if (missingVariables.length > 0) {
    throw new Error(
        `Missing environment variables: ${missingVariables.join(', ')}`
    )
}

const accessSecret = process.env.JWT_ACCESS_SECRET
const refreshSecret = process.env.JWT_REFRESH_SECRET

if (accessSecret.length < 64 || refreshSecret.length < 64) {
    throw new Error(
        'JWT secrets must contain at least 64 characters.'
    )
}

if (accessSecret === refreshSecret) {
    throw new Error(
        'Access and refresh JWT secrets must be different.'
    )
}

if (!process.env.MONGODB_URI.startsWith('mongodb+srv://')) {
    throw new Error(
        'Invalid MongoDB URI. An Atlas mongodb+srv:// URI is required.'
    )
}

export const env = Object.freeze({
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: Number(process.env.PORT) || 5000,
    CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
    MONGODB_URI: process.env.MONGODB_URI,
    JWT_ACCESS_SECRET: accessSecret,
    JWT_REFRESH_SECRET: refreshSecret,
})