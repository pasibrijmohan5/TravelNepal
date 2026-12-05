import dns from 'node:dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);

import mongoose from 'mongoose'
import { env } from './env.js'

const connection = mongoose.connection

// Connection status events
connection.on('connected', () => {
    console.log('MongoDB: Successfully connected to Atlas.')
    console.log(`Database: ${connection.name}`)
})

connection.on('disconnected', () => {
    console.error('MongoDB: Database connection lost.')
})

connection.on('reconnected', () => {
    console.log('MongoDB: Connection successfully restored.')
})

connection.on('error', (error) => {
    // Do not print connection strings or credentials.
    console.error(
        'MongoDB connection error:',
        error.name || 'Unknown database error'
    )
})

// Connect to MongoDB Atlas
export const connectDB = async () => {
    try {
        console.log('Connecting to MongoDB Atlas...')

        await mongoose.connect(env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 10000,
        })

        return connection
    } catch (error) {
        console.error(`\nMongoDB connection failed.${error}`)

        if (error.code === 18 || /authentication failed/i.test(error.message || '')) {
            console.error('Reason: Database username or password is incorrect.')
        } else if (
            error.code === 'ENOTFOUND' ||
            error.code === 'ECONNREFUSED'
        ) {
            console.error('Reason: MongoDB server cannot be reached.')
        } else if (error.name === 'MongooseServerSelectionError') {
            console.error(
                'Reason: Check your Atlas IP access list, cluster status, DNS and network connectivity.'
            )
        } else if (error.name === 'MongoParseError') {
            console.error('Reason: MongoDB connection URI format is invalid.')
        } else {
            console.error('Reason:', error || 'Unknown error')
        }

        throw new Error('Unable to connect to MongoDB Atlas.')
    }
}

// Close MongoDB connection
export const disconnectDB = async () => {
    if (connection.readyState !== 0) {
        await mongoose.disconnect()
        console.log('MongoDB: Connection closed successfully.')
    }
}

// Reusable connection status
export const getDBStatus = () => {
    const states = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting',
    }

    return {
        status: states[connection.readyState] || 'unknown',
        database: connection.name || null,
    }
}
