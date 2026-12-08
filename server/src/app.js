
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { env } from './config/env.js';
import { getDBStatus } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import partnerDocumentRoutes from './routes/partnerDocument.routes.js';

import adminRoutes from './routes/admin.routes.js';

import partnerRoutes from './routes/partner.routes.js';
import adminDocumentRoutes from './routes/adminDocument.routes.js';
import partnerResubmissionRoutes from './routes/partnerResubmission.routes.js';
import adminPartnerRoutes from './routes/adminPartner.routes.js';
import destinationRoutes from './routes/destination.routes.js';
import adminDestinationRoutes from './routes/adminDestination.routes.js';
const app = express();

// ==========================================
// 1. SECURITY MIDDLEWARE
// ==========================================

app.use(helmet());

// ==========================================
// 2. CORS CONFIGURATION
// ==========================================

app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ==========================================
// 3. REQUEST PARSING
// ==========================================

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Parse cookies for refresh-token authentication
app.use(cookieParser());

// ==========================================
// 4. REQUEST LOGGING
// ==========================================

app.use(morgan('dev'));

// ==========================================
// 5. WELCOME ENDPOINT
// ==========================================

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Welcome to TravelNepal AI API',
        version: '1.0.0',
    });
});

// ==========================================
// 6. DATABASE HEALTH ENDPOINT
// ==========================================

app.get('/api/health', (req, res) => {
    const database = getDBStatus();

    const healthy = database.status === 'connected';

    res.status(healthy ? 200 : 503).json({
        success: healthy,
        service: 'TravelNepal AI Express Server',
        status: healthy ? 'healthy' : 'degraded',
        database,
        timestamp: new Date().toISOString(),
    });
});

// ==========================================
// 7. AUTHENTICATION ROUTES
// ==========================================

app.use('/api/v1/auth', authRoutes);

app.use('/api/v1/admin', adminRoutes);

app.use('/api/v1/partners', partnerRoutes);
app.use('/api/v1/partners', partnerDocumentRoutes);
app.use('/api/v1/admin/partners', adminDocumentRoutes);
app.use('/api/v1/partners', partnerResubmissionRoutes);
app.use('/api/v1/admin/partners', adminPartnerRoutes);
// Public destination routes
app.use('/api/v1/destinations', destinationRoutes);

// Admin destination routes
app.use('/api/v1/admin/destinations', adminDestinationRoutes);
// ==========================================
// 8. 404 HANDLER
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found',
    });
});

// ==========================================
// 9. CENTRAL ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
    console.error('Application error:', err.name || 'Unknown error');

    res.status(err.status || 500).json({
        success: false,
        message: err.status
            ? err.message
            : 'Internal server error',
    });
});

export default app;
