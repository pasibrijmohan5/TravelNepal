
import dotenv from 'dotenv'
import app from './app.js'

dotenv.config()

const PORT = process.env.PORT || 5000

const server = app.listen(PORT, () => {
    console.log('====================================')
    console.log(' TravelNepal AI Backend Started')
    console.log(` Server: http://localhost:${PORT}`)
    console.log(` Health: http://localhost:${PORT}/api/health`)
    console.log('====================================')
})

const shutdown = (signal) => {
    console.log(`${signal} received. Closing server...`)

    server.close(() => {
        console.log('Express server closed.')
        process.exit(0)
    })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
