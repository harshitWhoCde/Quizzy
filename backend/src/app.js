const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

// ==========================================
// IMPORT ROUTERS & MIDDLEWARE
// ==========================================
const authRoutes = require('./routes/authRoutes');
const quizRoutes = require('./routes/quizRoutes');           // Added: Core quiz logic
const analyticsRoutes = require('./routes/analyticsRoutes'); // Added: Student dashboard data
const errorHandler = require('./middlewares/errorHandler');

const app = express();
const allowedOrigins = [
    process.env.CLIENT_URL,
    'http://localhost:5173',
    'http://localhost:3000'
].filter(Boolean);

// ==========================================
// GLOBAL MIDDLEWARE
// ==========================================
app.use(helmet()); 
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));

// ==========================================
// HEALTH CHECK
// ==========================================
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'success', message: 'API is running smoothly' });
});

// ==========================================
// MOUNT ROUTERS
// ==========================================
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/quizzes', quizRoutes);         // Mounts all /api/v1/quizzes routes
app.use('/api/v1/analytics', analyticsRoutes);  // Mounts all /api/v1/analytics routes

// ==========================================
// GLOBAL ERROR HANDLER (MUST BE LAST)
// ==========================================
app.use(errorHandler);

module.exports = app;
