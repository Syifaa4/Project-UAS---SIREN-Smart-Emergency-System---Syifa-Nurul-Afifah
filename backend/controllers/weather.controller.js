const axios = require("axios");

exports.getWeatherByCity = async (req, res) => {
    try {
        const city = req.params.city;
        
        const response = await axios.get(
            `https://api.openweathermap.org/data/2.5/weather`,
            {
                params: {
                    q: city,
                    units: "metric",
                    appid: process.env.WEATHER_API_KEY,
                    lang: "id"
                }
            }
        );
        
        const data = response.data;
        
        // Konversi arah angin
        const windDirections = ['U', 'UTL', 'TL', 'T', 'TM', 'M', 'BD', 'B', 'BDD', 'D', 'TDD', 'TL'];
        const windIndex = Math.round(data.wind.deg / 30) % 12;
        
        res.json({
            status: "success",
            city: data.name,
            country: data.sys.country,
            temperature: data.main.temp,
            feels_like: data.main.feels_like,
            temp_min: data.main.temp_min,
            temp_max: data.main.temp_max,
            humidity: data.main.humidity,
            pressure: data.main.pressure,
            wind_speed: data.wind.speed,
            wind_speed_kmh: (data.wind.speed * 3.6).toFixed(1),
            wind_direction: windDirections[windIndex],
            wind_deg: data.wind.deg,
            weather: data.weather[0].description,
            weather_main: data.weather[0].main,
            weather_icon: data.weather[0].icon,
            clouds: data.clouds.all,
            visibility: (data.visibility / 1000).toFixed(1), // Convert to km
            sunrise: new Date(data.sys.sunrise * 1000).toLocaleTimeString('id-ID'),
            sunset: new Date(data.sys.sunset * 1000).toLocaleTimeString('id-ID'),
            timestamp: new Date().toISOString()
        });
        
    } catch (err) {
        res.status(404).json({
            status: "error",
            message: "Kota tidak ditemukan atau data cuaca tidak tersedia"
        });
    }
};