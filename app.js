const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
const authRoutes = require('./backend/routes/auth-route');
const disasterRoutes = require('./backend/routes/disaster-route');
const reportRoutes = require('./backend/routes/report-route');
const bmkgRoutes = require('./backend/routes/bmkg-route');
const weatherRoutes = require('./backend/routes/weather-route');

// Serve static files FIRST
app.use(express.static(path.join(__dirname, 'frontend')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/disaster', disasterRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/bmkg', bmkgRoutes);
app.use('/api/weather', weatherRoutes);

// API test endpoint
app.get('/api/test', (req, res) => {
    res.json({
        success: true,
        message: 'API is working',
        timestamp: new Date().toISOString(),
        endpoints: {
            auth: {
                register: '/api/auth/register (POST)',
                login: '/api/auth/login (POST)',
                logout: '/api/auth/logout (POST)'
            },
            disaster: {
                gempa: '/api/disaster/gempa (GET)',
                tsunami: '/api/disaster/tsunami (GET)',
                weather: '/api/disaster/weather?city=jakarta (GET)',
                hujan: '/api/disaster/hujan?city=jakarta (GET)',
                angin: '/api/disaster/angin?city=jakarta (GET)',
                forecast: '/api/disaster/prakiraancuaca?city=jakarta (GET)'
            },
            bmkg: {
                gempa: '/api/bmkg (GET)',
                tsunami: '/api/bmkg/tsunami (GET)'
            },
            weather: '/api/weather?city=jakarta (GET)',
            reports: {
                categories: '/api/reports/categories (GET)',
                my_reports: '/api/reports/my-reports (GET) - Requires auth'
            }
        }
    });
});

// API test connectivity
app.get('/api/test-real', async (req, res) => {
    try {
        const axios = require('axios');
        
        // Test BMKG connection
        let bmkgStatus = '❌ Offline';
        try {
            await axios.get('https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json', {
                timeout: 3000
            });
            bmkgStatus = '✅ Online';
        } catch (bmkgErr) {
            bmkgStatus = `❌ ${bmkgErr.message}`;
        }
        
        // Test OpenWeather connection
        let weatherStatus = '❌ Offline';
        try {
            const API_KEY = process.env.WEATHER_API_KEY || "da26d3331e07182d51868f7417879a8a";
            await axios.get('https://api.openweathermap.org/data/2.5/weather', {
                params: {
                    q: 'jakarta',
                    appid: API_KEY,
                    units: 'metric'
                },
                timeout: 3000
            });
            weatherStatus = '✅ Online';
        } catch (weatherErr) {
            weatherStatus = `❌ ${weatherErr.message}`;
        }
        
        res.json({
            success: true,
            message: 'API Connectivity Test',
            timestamp: new Date().toISOString(),
            connectivity: {
                bmkg_api: bmkgStatus,
                weather_api: weatherStatus,
                backend_server: '✅ Running on port ' + (process.env.PORT || 5000)
            },
            note: 'Test koneksi ke API eksternal'
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Test failed',
            error: error.message
        });
    }
});

// Frontend Routes
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'register.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'dashboard.html'));
});

app.get('/admin-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'dashboard.html'));
});

app.get('/user-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'dashboard.html'));
});

// Root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// ========== 404 HANDLER YANG BENAR ==========

// 404 handler untuk API yang tidak ditemukan
app.use('/api/', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found',
        requested: req.originalUrl,
        available_endpoints: [
            '/api/test',
            '/api/auth/register',
            '/api/auth/login',
            '/api/disaster/gempa',
            '/api/disaster/tsunami',
            '/api/disaster/weather?city=jakarta',
            '/api/disaster/hujan?city=jakarta',
            '/api/disaster/angin?city=jakarta',
            '/api/disaster/prakiraancuaca?city=jakarta',
            '/api/bmkg',
            '/api/bmkg/tsunami',
            '/api/weather?city=jakarta',
            '/api/reports/categories'
        ]
    });
});

// 404 handler untuk frontend - redirect to index
app.get('/', (req, res) => {
    // Jika request untuk file yang tidak ada, redirect ke index
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({
            success: false,
            message: 'API endpoint not found'
        });
    }
    res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('❌ Server Error:', err.message);
    res.status(500).json({
        success: false,
        message: 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`
    ============================================
    🚀 SERVER BERHASIL DIMULAI
    ============================================
    🌐 Server: http://localhost:${PORT}
    📊 Dashboard: http://localhost:${PORT}/dashboard
    🔐 Login: http://localhost:${PORT}/login
    👤 Register: http://localhost:${PORT}/register
    ⚡ API Test: http://localhost:${PORT}/api/test
    📡 API Status: http://localhost:${PORT}/api/test-real
    ============================================
    ✅ Semua sistem siap digunakan!
    ============================================
    `);
});