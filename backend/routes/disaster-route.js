const express = require("express");
const router = express.Router();
const disasterController = require("../controllers/disaster.controller");

// ========== REAL DATA ENDPOINTS ==========

// GET /api/disaster/gempa - Data gempa REAL dari BMKG
router.get("/gempa", disasterController.gempa);

// GET /api/disaster/tsunami - Status tsunami REAL dari BMKG
router.get("/tsunami", disasterController.tsunami);

// GET /api/disaster/hujan - Data cuaca/hujan REAL dari OpenWeather
router.get("/hujan", disasterController.hujan);

// GET /api/disaster/angin - Data angin REAL dari OpenWeather
router.get("/angin", disasterController.angin);

// GET /api/disaster/weather - Data cuaca sekarang REAL
router.get("/weather", disasterController.weather);

// GET /api/disaster/prakiraancuaca - Prakiraan cuaca REAL 18 jam
router.get("/prakiraancuaca", disasterController.prakiraanCuaca);
router.get("/prakiraan-cuaca", disasterController.prakiraanCuaca); // Alias

// Dashboard data (placeholder)
router.get("/dashboard", async (req, res) => {
    try {
        const city = req.query.city || "jakarta";
        
        res.json({
            success: true,
            message: "Gunakan endpoint individual untuk data lengkap",
            city: city,
            endpoints: {
                gempa: "/api/disaster/gempa",
                tsunami: "/api/disaster/tsunami",
                weather: `/api/disaster/weather?city=${city}`,
                wind: `/api/disaster/angin?city=${city}`,
                forecast: `/api/disaster/prakiraancuaca?city=${city}`
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;