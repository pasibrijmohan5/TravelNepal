import dns from 'node:dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);
import app from './app.js'
import { env } from './config/env.js'
import { connectDB, disconnectDB } from './config/db.js'

let server
let shuttingDown = false

// Graceful shutdown
const shutdown = async (signal) => {
    if (shuttingDown) return

    shuttingDown = true

    console.log(`\n${signal} received.`)
    console.log('Starting graceful shutdown...')

    try {
        // Stop accepting new HTTP requests
        if (server) {
            await new Promise((resolve, reject) => {
                server.close((error) => {
                    if (error) reject(error)
                    else resolve()
                })
            })
        }

        // Close database connection
        await disconnectDB()

        console.log('TravelNepal AI server stopped safely.')
        process.exit(0)
    } catch (error) {
        console.error('Shutdown error:', error.name || 'Unknown error')
        process.exit(1)
    }
}

// Start application
const startServer = async () => {
    try {
        // Connect database first
        await connectDB()

        // Start Express only after successful DB connection
        server = app.listen(env.PORT, () => {
            console.log('\n====================================')
            console.log(' TravelNepal AI Backend Started')
            console.log(` Server: http://localhost:${env.PORT}`)
            console.log(` Health: http://localhost:${env.PORT}/api/health`)
            console.log(' Database: MongoDB Atlas Connected')
            console.log('====================================\n')
        })
    } catch (error) {
        console.error('\nBackend startup failed.')
        console.error(error.message)
        process.exit(1)
    }
}

// Handle termination signals
process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

// Handle unexpected promise errors
process.on('unhandledRejection', (error) => {
    console.error('Unhandled rejection:', error.name || 'Unknown error')
    shutdown('UNHANDLED REJECTION')
})

// Start
startServer()
