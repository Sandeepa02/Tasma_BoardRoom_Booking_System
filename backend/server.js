require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDB, pool } = require('./config/db');
const seedData = require('./seed');
const { checkEmailConfig } = require('./config/email');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();
const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_URL = (process.env.PUBLIC_URL || '').replace(/\/+$/, '');

// Initialize MySQL (XAMPP) and seed default admin/data
initDB()
    .then(() => seedData())
    .catch((err) => {
        console.error('❌ MySQL initialization error:', err.message);
    });

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/bookings', bookingRoutes);

// Health check endpoint (also verifies the MySQL connection)
app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({
            status: 'ok',
            database: 'ok',
            time: new Date().toISOString()
        });
    } catch (err) {
        console.error('Health check failed:', err.message);
        res.status(503).json({
            status: 'degraded',
            database: 'error',
            time: new Date().toISOString()
        });
    }
});

// Serve frontend static files from frontend directory
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Fallback to index.html for root path
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

const server = app.listen(PORT, HOST, () => {
    console.log(`=========================================`);
    console.log(`🚀 TASMA Boardroom Server running!`);
    console.log(`📡 Listening:  ${HOST}:${PORT}`);
    console.log(`📍 Local URL:  http://localhost:${PORT}`);
    console.log(`📡 API URL:    http://localhost:${PORT}/api`);
    if (PUBLIC_URL) {
        console.log(`🌐 Public URL: ${PUBLIC_URL}`);
        if (PUBLIC_URL.startsWith('http://')) {
            console.log(`⚠️  WAN access is plain HTTP - credentials are not encrypted.`);
        }
    }
    console.log(`=========================================`);
    checkEmailConfig();
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use. Stop the other process or set PORT to a free port.`);
    } else if (err.code === 'EACCES') {
        console.error(`❌ Not allowed to bind ${HOST}:${PORT}. Use a port above 1024 or run with sufficient permissions.`);
    } else {
        console.error('❌ Server error:', err.message);
    }
    process.exit(1);
});
