const express = require("express");
const router = express.Router();
const axios = require("axios");

// GET CUACA REAL
router.get("/", async (req, res) => {
    try {
        const { city } = req.query;
        
        if (!city) {
            return res.status(400).json({
                success: false,
                message: "Parameter 'city' diperlukan. Contoh: /api/weather?city=jakarta"
            });
        }
        
        const API_KEY = process.env.WEATHER_API_KEY || "da26d3331e07182d51868f7417879a8a";
        
        console.log(`🔍 Fetching REAL weather for: ${city}`);
        
        const response = await axios.get(
            "https://api.openweathermap.org/data/2.5/weather",
            {
                params: {
                    q: city,
                    appid: API_KEY,
                    units: "metric",
                    lang: "id"
                },
                timeout: 10000
            }
        );
        
        const data = response.data;
        
        // Fungsi untuk arah angin
        const getWindDirection = (deg) => {
            if (deg === undefined || deg === null) return "Tidak diketahui";
            const directions = ['U', 'UTL', 'TL', 'T', 'TM', 'M', 'BD', 'B', 'BDD', 'D', 'TDD', 'TL'];
            return directions[Math.round((deg % 360) / 30) % 12];
        };
        
        res.json({
            success: true,
            city: data.name,
            temperature: Math.round(data.main.temp),
            feels_like: Math.round(data.main.feels_like),
            humidity: data.main.humidity,
            pressure: data.main.pressure,
            wind_speed: (data.wind.speed * 3.6).toFixed(1),
            wind_deg: data.wind.deg,
            wind_direction: getWindDirection(data.wind.deg),
            description: data.weather[0].description,
            icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}.png`,
            icon_code: data.weather[0].icon,
            country: data.sys.country,
            sunrise: new Date(data.sys.sunrise * 1000).toLocaleTimeString('id-ID'),
            sunset: new Date(data.sys.sunset * 1000).toLocaleTimeString('id-ID'),
            visibility: (data.visibility / 1000).toFixed(1),
            clouds: data.clouds.all,
            timestamp: new Date().toISOString()
        });
        
    } catch (error) {
        console.error("❌ OpenWeather API Error:", error.message);
        
        // Fallback dengan data simulasi
        const hash = city ? city.split('').reduce((a, b) => a + b.charCodeAt(0), 0) : 0;
        const now = new Date();
        const hour = now.getHours();
        let temp = 28;
        
        if (hour < 6) temp = 23 + (hash % 5);
        else if (hour < 12) temp = 27 + (hash % 6);
        else if (hour < 18) temp = 31 + (hash % 8);
        else temp = 25 + (hash % 5);
        
        res.json({
            success: true,
            city: city ? city.charAt(0).toUpperCase() + city.slice(1) : "Jakarta",
            temperature: temp,
            humidity: 65 + (hash % 25),
            wind_speed: (5 + (hash % 15)).toFixed(1),
            description: ['Cerah', 'Berawan', 'Hujan Ringan'][hash % 3],
            icon: `https://openweathermap.org/img/wn/01d.png`,
            icon_code: '01d',
            country: "ID",
            timestamp: new Date().toISOString(),
            note: "Using simulated data - API offline"
        });
    }
});

module.exports = router;