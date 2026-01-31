const axios = require("axios");
const cache = require("../config/cache");

const WEATHER_API_KEY = process.env.WEATHER_API_KEY || "da26d3331e07182d51868f7417879a8a";

// Fungsi helper untuk arah angin
function getWindDirection(deg) {
    if (deg === undefined || deg === null) return "Tidak diketahui";
    const directions = ['U', 'UTL', 'TL', 'T', 'TM', 'M', 'BD', 'B', 'BDD', 'D', 'TDD', 'TL'];
    return directions[Math.round((deg % 360) / 30) % 12];
}

// ========== GEMPA REAL ==========

// GEMPA REAL
exports.gempa = async (req, res) => {
    try {
        console.log('📍 Fetching REAL earthquake data from BMKG...');
        
        // Cek cache sederhana
        const cacheKey = 'gempa_data';
        const cached = cache.get(cacheKey);
        
        if (cached) {
            console.log('📦 Using cached earthquake data');
            return res.json(cached);
        }
        
        const response = await axios.get(
            "https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json",
            { timeout: 10000 }
        );
        
        const gempa = response.data.Infogempa.gempa;
        
        const result = {
            success: true,
            data: {
                tanggal: gempa.Tanggal,
                jam: gempa.Jam,
                magnitude: gempa.Magnitude,
                kedalaman: gempa.Kedalaman,
                wilayah: gempa.Wilayah,
                potensi: gempa.Potensi || "Tidak berpotensi tsunami",
                dirasakan: gempa.Dirasakan || "Tidak dirasakan"
            }
        };
        
        // Cache untuk 1 menit
        cache.set(cacheKey, result, 60);
        
        res.json(result);
        
    } catch (error) {
        console.error("❌ BMKG Error:", error.message);
        res.status(500).json({
            success: false,
            message: "Gagal mengambil data gempa"
        });
    }
};

// HUJAN/CUACA REAL
exports.hujan = async (req, res) => {
    try {
        const { city } = req.query || "jakarta";
        
        console.log(`☀️ Fetching REAL weather for ${city}...`);
        
        // Cek cache
        const cacheKey = `weather_${city}`;
        const cached = cache.get(cacheKey);
        
        if (cached) {
            console.log(`📦 Using cached weather for ${city}`);
            return res.json(cached);
        }
        
        const response = await axios.get(
            "https://api.openweathermap.org/data/2.5/weather",
            {
                params: {
                    q: city,
                    appid: WEATHER_API_KEY,
                    units: "metric",
                    lang: "id"
                },
                timeout: 10000
            }
        );
        
        const data = response.data;
        
        const result = {
            success: true,
            data: {
                kota: data.name,
                suhu: Math.round(data.main.temp),
                feels_like: Math.round(data.main.feels_like),
                kelembapan: data.main.humidity,
                tekanan: data.main.pressure,
                angin_kmh: (data.wind.speed * 3.6).toFixed(1),
                arah_angin: getWindDirection(data.wind.deg),
                kondisi: data.weather[0].description,
                icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`
            }
        };
        
        // Cache untuk 10 menit
        cache.set(cacheKey, result, 600);
        
        res.json(result);
        
    } catch (error) {
        console.error("❌ Weather Error:", error.message);
        res.status(500).json({
            success: false,
            message: "Gagal mengambil data cuaca"
        });
    }
};

// ========== TSUNAMI REAL ==========
exports.tsunami = async (req, res) => {
    try {
        console.log('🌊 Checking REAL tsunami alerts...');
        
        const response = await axios.get(
            "https://data.bmkg.go.id/DataMKG/TEWS/tsunami.json",
            {
                timeout: 10000,
                headers: { 'Cache-Control': 'no-cache' }
            }
        );
        
        const hasTsunamiData = response.data && 
                              response.data.Infotsunami &&
                              response.data.Infotsunami.gempa &&
                              response.data.Infotsunami.gempa.length > 0;
        
        let tsunamiAlerts = [];
        if (hasTsunamiData) {
            tsunamiAlerts = response.data.Infotsunami.gempa;
        }
        
        res.json({
            success: true,
            status: "success",
            source: "BMKG Indonesia",
            last_update: new Date().toISOString(),
            data: {
                has_tsunami_alert: hasTsunamiData,
                tsunami_count: tsunamiAlerts.length,
                tsunami_alerts: tsunamiAlerts,
                message: hasTsunamiData ? 
                    `⚠️ ADA PERINGATAN TSUNAMI! (${tsunamiAlerts.length} alert)` : 
                    "✅ TIDAK ada peringatan tsunami saat ini",
                note: "Data langsung dari sistem peringatan dini tsunami BMKG"
            }
        });
        
    } catch (error) {
        console.error("❌ Tsunami API Error:", error.message);
        
        // Fallback: cek dari data gempa terkini
        try {
            const gempaResponse = await axios.get(
                "https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json",
                { timeout: 5000 }
            );
            
            if (gempaResponse.data && gempaResponse.data.Infogempa && gempaResponse.data.Infogempa.gempa) {
                const gempa = gempaResponse.data.Infogempa.gempa;
                const hasTsunami = gempa.Potensi && gempa.Potensi.toLowerCase().includes("tsunami");
                
                return res.json({
                    success: true,
                    status: "success",
                    source: "BMKG (Gempa Analysis)",
                    last_update: new Date().toISOString(),
                    data: {
                        has_tsunami_alert: hasTsunami,
                        tsunami_count: hasTsunami ? 1 : 0,
                        tsunami_alerts: hasTsunami ? [{
                            magnitude: gempa.Magnitude,
                            location: gempa.Wilayah,
                            time: gempa.DateTime,
                            note: "Berdasarkan analisis gempa terkini"
                        }] : [],
                        message: hasTsunami ? 
                            "⚠️ POTENSI TSUNAMI berdasarkan gempa terkini" : 
                            "✅ Tidak ada indikasi tsunami",
                        note: "Analisis berdasarkan data gempa terbaru"
                    }
                });
            }
        } catch (gempaErr) {
            console.error("❌ Gempa fallback error:", gempaErr.message);
        }
        
        res.status(503).json({
            success: false,
            status: "error",
            message: "Tidak dapat memeriksa status tsunami",
            error: error.message
        });
    }
};

// ========== CUACA/HUJAN REAL ==========
exports.hujan = async (req, res) => {
    try {
        const { city } = req.query;
        
        if (!city) {
            return res.status(400).json({
                success: false,
                message: "Parameter city diperlukan. Contoh: /api/disaster/hujan?city=jakarta"
            });
        }
        
        console.log(`🌧️ Fetching REAL weather for ${city}...`);
        
        const response = await axios.get(
            "https://api.openweathermap.org/data/2.5/weather",
            {
                params: {
                    q: city,
                    appid: WEATHER_API_KEY,
                    units: "metric",
                    lang: "id"
                },
                timeout: 10000
            }
        );
        
        const data = response.data;
        
        // Tentukan intensitas hujan
        let rainIntensity = 0;
        let rainLevel = "TIDAK HUJAN";
        
        if (data.weather[0].main === 'Rain' || data.weather[0].description.includes('hujan')) {
            if (data.weather[0].description.includes('ringan') || data.weather[0].description.includes('gerimis')) {
                rainIntensity = 5;
                rainLevel = "HUJAN RINGAN";
            } else if (data.weather[0].description.includes('sedang')) {
                rainIntensity = 15;
                rainLevel = "HUJAN SEDANG";
            } else if (data.weather[0].description.includes('lebat') || data.weather[0].description.includes('deras')) {
                rainIntensity = 30;
                rainLevel = "HUJAN LEBAT";
            } else {
                rainIntensity = 10;
                rainLevel = "HUJAN";
            }
        }
        
        const resultData = {
            success: true,
            status: "success",
            source: "OpenWeather API",
            last_update: new Date().toISOString(),
            data: {
                kota: data.name,
                negara: data.sys.country,
                suhu: Math.round(data.main.temp),
                feels_like: Math.round(data.main.feels_like),
                temp_min: Math.round(data.main.temp_min),
                temp_max: Math.round(data.main.temp_max),
                kelembapan: data.main.humidity,
                tekanan: data.main.pressure,
                angin_ms: data.wind.speed,
                angin_kmh: (data.wind.speed * 3.6).toFixed(1),
                arah_angin: data.wind.deg,
                arah_angin_text: getWindDirection(data.wind.deg),
                kondisi: data.weather[0].description,
                kondisi_main: data.weather[0].main,
                icon: data.weather[0].icon,
                icon_url: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
                intensitas_hujan: rainIntensity,
                level_hujan: rainLevel,
                awan: data.clouds.all,
                visibility_km: (data.visibility / 1000).toFixed(1),
                sunrise: new Date(data.sys.sunrise * 1000).toLocaleTimeString('id-ID'),
                sunset: new Date(data.sys.sunset * 1000).toLocaleTimeString('id-ID'),
                latitude: data.coord.lat,
                longitude: data.coord.lon,
                note: "Data real-time dari OpenWeather API"
            }
        };
        
        res.json(resultData);
        
    } catch (error) {
        console.error("❌ OpenWeather Error:", error.message);
        res.status(503).json({
            success: false,
            status: "error",
            message: `Gagal mengambil data cuaca untuk ${req.query.city}`,
            error: error.message,
            suggestion: "Coba kota lain seperti: jakarta, surabaya, bandung, medan"
        });
    }
};

// ========== ANGIN REAL ==========
exports.angin = async (req, res) => {
    try {
        const { city } = req.query;
        
        if (!city) {
            return res.json({
                success: true,
                message: "Contoh: /api/disaster/angin?city=jakarta",
                example_cities: ["jakarta", "surabaya", "bandung", "medan", "makassar"]
            });
        }
        
        console.log(`💨 Fetching REAL wind data for ${city}...`);
        
        const response = await axios.get(
            "https://api.openweathermap.org/data/2.5/weather",
            {
                params: {
                    q: city,
                    appid: WEATHER_API_KEY,
                    units: "metric",
                    lang: "id"
                },
                timeout: 10000
            }
        );
        
        const data = response.data;
        const windKmh = (data.wind.speed * 3.6).toFixed(1);
        
        // Tentukan status
        let status = "NORMAL";
        let status_level = "info";
        let warning = false;
        let recommendation = "Kondisi normal, aman untuk aktivitas luar";
        
        if (windKmh > 60) {
            status = "SANGAT KENCANG ⚠️";
            status_level = "danger";
            warning = true;
            recommendation = "HINDARI aktivitas luar ruangan! Berpotensi bahaya.";
        } else if (windKmh > 40) {
            status = "KENCANG ⚠️";
            status_level = "warning";
            warning = true;
            recommendation = "Hati-hati aktivitas luar ruangan. Kemungkinan angin kencang.";
        } else if (windKmh > 20) {
            status = "SEDANG";
            status_level = "info";
            recommendation = "Kondisi normal, tetap waspada.";
        }
        
        res.json({
            success: true,
            status: "success",
            source: "OpenWeather API",
            last_update: new Date().toISOString(),
            data: {
                kota: data.name,
                negara: data.sys.country,
                kecepatan_ms: data.wind.speed,
                kecepatan_kmh: windKmh,
                arah_derajat: data.wind.deg,
                arah_text: getWindDirection(data.wind.deg),
                status: status,
                status_level: status_level,
                warning: warning,
                recommendation: recommendation,
                suhu: Math.round(data.main.temp),
                kondisi: data.weather[0].description,
                tekanan: data.main.pressure,
                note: "Data real-time dari OpenWeather API"
            }
        });
        
    } catch (error) {
        console.error("❌ Wind API Error:", error.message);
        res.status(503).json({
            success: false,
            status: "error",
            message: "Gagal mengambil data angin",
            error: error.message
        });
    }
};

// ========== WEATHER REAL ==========
exports.weather = async (req, res) => {
    try {
        const { city } = req.query;
        
        if (!city) {
            return res.status(400).json({
                success: false,
                message: "Parameter city diperlukan"
            });
        }
        
        console.log(`☀️ Fetching REAL weather for ${city}...`);
        
        const response = await axios.get(
            "https://api.openweathermap.org/data/2.5/weather",
            {
                params: {
                    q: city,
                    appid: WEATHER_API_KEY,
                    units: "metric",
                    lang: "id"
                },
                timeout: 10000
            }
        );
        
        const data = response.data;
        
        res.json({
            success: true,
            status: "success",
            source: "OpenWeather API",
            last_update: new Date().toISOString(),
            data: {
                kota: data.name,
                negara: data.sys.country,
                suhu: Math.round(data.main.temp),
                feels_like: Math.round(data.main.feels_like),
                kelembapan: data.main.humidity,
                tekanan: data.main.pressure,
                angin_kmh: (data.wind.speed * 3.6).toFixed(1),
                arah_angin: getWindDirection(data.wind.deg),
                kondisi: data.weather[0].description,
                icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
                icon_code: data.weather[0].icon,
                sunrise: new Date(data.sys.sunrise * 1000).toLocaleTimeString('id-ID'),
                sunset: new Date(data.sys.sunset * 1000).toLocaleTimeString('id-ID'),
                visibility_km: (data.visibility / 1000).toFixed(1),
                latitude: data.coord.lat,
                longitude: data.coord.lon,
                note: "Data cuaca real-time saat ini"
            }
        });
        
    } catch (error) {
        console.error("❌ Current Weather Error:", error.message);
        res.status(503).json({
            success: false,
            status: "error",
            message: "Gagal mengambil data cuaca saat ini",
            error: error.message
        });
    }
};

// ========== PRAKIRAAN CUACA REAL ==========
exports.prakiraanCuaca = async (req, res) => {
    try {
        const { city } = req.query;
        const targetCity = city || "jakarta";
        
        console.log(`🌤️ Fetching REAL forecast for ${targetCity}...`);
        
        const response = await axios.get(
            "https://api.openweathermap.org/data/2.5/forecast",
            {
                params: {
                    q: targetCity,
                    appid: WEATHER_API_KEY,
                    units: "metric",
                    cnt: 8
                },
                timeout: 10000
            }
        );
        
        const forecasts = response.data.list.slice(0, 6).map(item => {
            const date = new Date(item.dt * 1000);
            return {
                datetime: date.toLocaleString('id-ID'),
                jam: date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
                tanggal: date.toLocaleDateString('id-ID'),
                suhu: Math.round(item.main.temp),
                feels_like: Math.round(item.main.feels_like),
                kelembapan: item.main.humidity,
                kondisi: item.weather[0].description,
                kondisi_main: item.weather[0].main,
                icon: item.weather[0].icon,
                icon_url: `https://openweathermap.org/img/wn/${item.weather[0].icon}.png`,
                angin_kmh: (item.wind.speed * 3.6).toFixed(1),
                arah_angin: getWindDirection(item.wind.deg),
                tekanan: item.main.pressure,
                kemungkinan_hujan: item.pop ? Math.round(item.pop * 100) : 0,
                awan: item.clouds.all
            };
        });
        
        res.json({
            success: true,
            status: "success",
            source: "OpenWeather API Forecast",
            last_update: new Date().toISOString(),
            data: {
                kota: response.data.city.name,
                negara: response.data.city.country,
                latitude: response.data.city.coord.lat,
                longitude: response.data.city.coord.lon,
                forecasts: forecasts,
                total_forecasts: forecasts.length,
                interval: "3 jam",
                periode: "18 jam ke depan",
                note: "Prakiraan cuaca 18 jam ke depan dengan interval 3 jam"
            }
        });
        
    } catch (error) {
        console.error("❌ Forecast API Error:", error.message);
        res.status(503).json({
            success: false,
            status: "error",
            message: "Gagal mengambil prakiraan cuaca",
            error: error.message
        });
    }
};