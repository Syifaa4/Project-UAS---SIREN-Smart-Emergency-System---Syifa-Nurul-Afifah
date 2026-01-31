const axios = require("axios");
const cache = require("../config/cache");

// GET /api/bmkg - REAL DATA FROM BMKG
const getGempa = async (req, res) => {
    try {
        console.log('🌍 Fetching FRESH earthquake data from BMKG...');
        
        // Cek cache dulu (5 menit)
        const cacheKey = 'bmkg_gempa';
        const cachedData = cache.get(cacheKey);
        
        if (cachedData) {
            console.log('📦 Using cached BMKG data');
            return res.json(cachedData);
        }
        
        // Fetch langsung dari BMKG dengan timestamp
        const timestamp = Date.now();
        const response = await axios.get(
            "https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json",
            {
                timeout: 10000,
                headers: {
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache'
                },
                params: {
                    _t: timestamp
                }
            }
        );
        
        if (!response.data || !response.data.Infogempa || !response.data.Infogempa.gempa) {
            throw new Error('Invalid BMKG response structure');
        }
        
        const gempa = response.data.Infogempa.gempa;
        
        console.log('📍 REAL Gempa data received from BMKG:', {
            magnitude: gempa.Magnitude,
            location: gempa.Wilayah,
            time: gempa.DateTime,
            coordinates: gempa.Coordinates
        });
        
        // Format data lengkap
        const dateTime = new Date(gempa.DateTime);
        const formattedTime = dateTime.toLocaleString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZone: 'Asia/Jakarta'
        });
        
        // URL Shakemap
        let shakemapUrl = null;
        if (gempa.Shakemap) {
            shakemapUrl = `https://data.bmkg.go.id/DataMKG/TEWS/${gempa.Shakemap}?t=${Date.now()}`;
        }
        
        const resultData = {
            success: true,
            status: "success",
            source: "BMKG Indonesia",
            last_update: new Date().toISOString(),
            data: {
                // Data utama
                magnitude: gempa.Magnitude,
                location: gempa.Wilayah,
                coordinates: gempa.Coordinates,
                depth: gempa.Kedalaman,
                time: formattedTime,
                date: gempa.Tanggal,
                hour: gempa.Jam,
                latitude: gempa.Lintang,
                longitude: gempa.Bujur,
                potential: gempa.Potensi || "Tidak berpotensi tsunami",
                felt: gempa.Dirasakan || "Tidak dirasakan",
                
                // Data tambahan
                shakemap: shakemapUrl,
                shakemap_filename: gempa.Shakemap,
                region: gempa.Wilayah,
                source_data: gempa
            },
            metadata: {
                api_source: "https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json",
                data_type: "earthquake",
                country: "Indonesia",
                note: "Data real-time dari Badan Meteorologi, Klimatologi, dan Geofisika (BMKG)"
            }
        };
        
        // Simpan ke cache (5 menit)
        cache.set(cacheKey, resultData, 300);
        
        res.json(resultData);
        
    } catch (err) {
        console.error('❌ BMKG API Error:', err.message);
        
        // JIKA GAGAL, AMBIL DARI SUMBER ALTERNATIF BMKG
        try {
            console.log('🔄 Trying BMKG gempaterkini.json...');
            const fallbackResponse = await axios.get(
                "https://data.bmkg.go.id/DataMKG/TEWS/gempaterkini.json",
                { 
                    timeout: 8000,
                    params: { _t: Date.now() }
                }
            );
            
            if (fallbackResponse.data && fallbackResponse.data.Infogempa &&
                fallbackResponse.data.Infogempa.gempa &&
                fallbackResponse.data.Infogempa.gempa.length > 0) {
                
                const latestGempa = fallbackResponse.data.Infogempa.gempa[0];
                const now = new Date();
                
                const fallbackData = {
                    success: true,
                    status: "success",
                    source: "BMKG (Alternative Source)",
                    last_update: now.toISOString(),
                    data: {
                        magnitude: latestGempa.Magnitude || "Data tidak tersedia",
                        location: latestGempa.Wilayah || "Lokasi tidak diketahui",
                        coordinates: latestGempa.Coordinates || "0,0",
                        depth: latestGempa.Kedalaman || "Tidak diketahui",
                        time: now.toLocaleString('id-ID'),
                        date: now.toLocaleDateString('id-ID'),
                        hour: now.toLocaleTimeString('id-ID'),
                        potential: "Data dari sumber alternatif",
                        felt: "Data dari gempaterkini.json",
                        note: "Data dari sumber cadangan BMKG"
                    }
                };
                
                return res.json(fallbackData);
            }
        } catch (fallbackErr) {
            console.error('❌ Fallback also failed:', fallbackErr.message);
        }
        
        // JIKA SEMUA GAGAL, RETURN ERROR DENGAN PESAN JELAS
        res.status(503).json({
            success: false,
            status: "error",
            message: "Tidak dapat menghubungi server BMKG. Silakan coba beberapa saat lagi.",
            error: err.message,
            note: "Pastikan koneksi internet stabil dan server BMKG dapat diakses"
        });
    }
};

// GET /api/bmkg/tsunami - REAL DATA
const getTsunami = async (req, res) => {
    try {
        console.log('🌊 Fetching REAL tsunami data from BMKG...');
        
        const response = await axios.get(
            "https://data.bmkg.go.id/DataMKG/TEWS/tsunami.json",
            {
                timeout: 10000,
                headers: { 
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache'
                },
                params: {
                    _t: Date.now()
                }
            }
        );
        
        const hasData = response.data && 
                       response.data.Infotsunami &&
                       response.data.Infotsunami.gempa &&
                       response.data.Infotsunami.gempa.length > 0;
        
        const tsunamiCount = hasData ? response.data.Infotsunami.gempa.length : 0;
        
        console.log('🌊 Tsunami data received:', { 
            has_tsunami: hasData, 
            count: tsunamiCount 
        });
        
        res.json({
            success: true,
            status: "success",
            source: "BMKG Indonesia",
            last_update: new Date().toISOString(),
            data: {
                has_tsunami: hasData,
                tsunami_count: tsunamiCount,
                tsunami_warnings: hasData ? response.data.Infotsunami.gempa : [],
                message: hasData ? 
                    `⚠️ PERINGATAN TSUNAMI! Terdapat ${tsunamiCount} peringatan aktif` : 
                    "✅ Tidak ada peringatan tsunami saat ini"
            }
        });
        
    } catch (err) {
        console.error('❌ Tsunami API Error:', err.message);
        
        // Cek dari data gempa terkini sebagai fallback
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
                        has_tsunami: hasTsunami,
                        tsunami_count: hasTsunami ? 1 : 0,
                        message: hasTsunami ? 
                            "⚠️ PERINGATAN TSUNAMI berdasarkan analisis gempa terkini" : 
                            "✅ Tidak ada indikasi tsunami",
                        note: "Data berdasarkan analisis potensi gempa terkini"
                    }
                });
            }
        } catch (gempaErr) {
            console.error('❌ Gempa fallback also failed:', gempaErr.message);
        }
        
        res.status(503).json({
            success: false,
            status: "error",
            message: "Tidak dapat memeriksa status tsunami. Server BMKG tidak dapat diakses.",
            error: err.message
        });
    }
};

// GET /api/bmkg/gempaterkini - MULTIPLE EARTHQUAKES
const getGempaTerkini = async (req, res) => {
    try {
        console.log('🌍 Fetching latest earthquakes from BMKG...');
        
        const response = await axios.get(
            "https://data.bmkg.go.id/DataMKG/TEWS/gempaterkini.json",
            {
                timeout: 10000,
                headers: { 'Cache-Control': 'no-cache' },
                params: { _t: Date.now() }
            }
        );
        
        const earthquakes = response.data.Infogempa.gempa || [];
        
        console.log(`📊 Received ${earthquakes.length} earthquakes from BMKG`);
        
        res.json({
            success: true,
            status: "success",
            source: "BMKG Indonesia",
            last_update: new Date().toISOString(),
            data: {
                count: earthquakes.length,
                earthquakes: earthquakes.map(eq => ({
                    date: eq.Tanggal,
                    time: eq.Jam,
                    coordinates: eq.Coordinates,
                    latitude: eq.Lintang,
                    longitude: eq.Bujur,
                    magnitude: eq.Magnitude,
                    depth: eq.Kedalaman,
                    location: eq.Wilayah,
                    note: "Data dari gempaterkini.json"
                }))
            }
        });
        
    } catch (err) {
        console.error('❌ Gempa Terkini API Error:', err.message);
        res.status(503).json({
            success: false,
            status: "error",
            message: "Tidak dapat mengambil data gempa terkini",
            error: err.message
        });
    }
};

module.exports = {
    getGempa,
    getTsunami,
    getGempaTerkini
};