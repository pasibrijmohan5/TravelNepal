
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'

import { env } from './config/env.js'
import { getDBStatus } from './config/db.js'

const app = express()

// Security middleware
app.use(helmet())

// CORS configuration
app.use(cors({
    origin: env.CLIENT_URL,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}))

// Request parsing
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))

// Request logging
app.use(morgan('dev'))

// Welcome endpoint
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Welcome to TravelNepal AI API',
        version: '1.0.0',
    })
})

// Database health endpoint
app.get('/api/health', (req, res) => {
    const database = getDBStatus()

    const healthy = database.status === 'connected'

    res.status(healthy ? 200 : 503).json({
        success: healthy,
        service: 'TravelNepal AI Express Server',
        status: healthy ? 'healthy' : 'degraded',
        database,
        timestamp: new Date().toISOString(),
    })
})

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found',
    })
})

// Central error handler
app.use((err, req, res, next) => {
    console.error('Application error:', err.name || 'Unknown error')

    res.status(err.status || 500).json({
        success: false,
        message: err.status
            ? err.message
            : 'Internal server error',
    })
})

export default app
