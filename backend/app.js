const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth-route");
const userRoutes = require("./routes/user-route");
const reportRoutes = require("./routes/report-route");
const responseRoutes = require("./routes/response-route");
const bmkgRoutes = require("./routes/bmkg-route");
const weatherRoutes = require("./routes/weather-route");
const disasterRoutes = require("./routes/disaster-route");
const dashboardRoutes = require("./routes/dashboard-route");

const logger = require("./middlewares/logger");

const app = express();

// ===== GLOBAL MIDDLEWARE =====
app.use(cors());
app.use(express.json());
app.use(logger);

// ===== TEST ROUTE =====
app.get('/', (req, res) => {
  res.json({ 
    message: '🚨 Emergency Management API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      reports: '/api/reports',
      bmkg: '/api/bmkg',
      weather: '/api/weather',
      disaster: '/api/disaster',
      dashboard: '/api/dashboard'
    }
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/responses", responseRoutes);
app.use("/api/bmkg", bmkgRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api", disasterRoutes);
app.use("/api/dashboard", dashboardRoutes);


app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    database: 'Connected',
    services: ['BMKG API', 'Weather API']
  });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});