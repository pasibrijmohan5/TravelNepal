
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import healthRoutes from './routes/health.routes.js'

dotenv.config()

const app = express()

// Security middleware
app.use(helmet())

// CORS configuration
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}))

// Request parsing
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))

// HTTP request logging
app.use(morgan('dev'))

// API welcome endpoint
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Welcome to TravelNepal AI API',
        version: '1.0.0',
    })
})

// Health check routes
app.use('/api/health', healthRoutes)

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found',
    })
})

// Central error handler
app.use((err, req, res, next) => {
    console.error(err.stack)

    res.status(err.status || 500).json({
        success: false,
        message: err.status ? err.message : 'Internal server error',
    })
})

export default app
