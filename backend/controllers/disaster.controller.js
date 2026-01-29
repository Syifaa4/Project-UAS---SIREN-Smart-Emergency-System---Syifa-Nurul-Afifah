const axios = require("axios");

const tsunamiTerkini = async (req, res) => {
  try {
    const response = await axios.get(
      "https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json"
    );

    const gempa = response.data.Infogempa.gempa;

    const bmkgTime = new Date(gempa.DateTime);
    const now = new Date();
    const delayMinutes = Math.floor((now - bmkgTime) / 60000);

    const isTsunami =
      gempa.Potensi &&
      gempa.Potensi.toLowerCase().includes("tsunami");

    res.status(200).json({
      status: "success",
      source: "BMKG Public API",
      last_update: gempa.DateTime,
      checked_at: now.toISOString(),
      delay_minutes: delayMinutes,
      tsunami: isTsunami,
      data: isTsunami ? gempa : null
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
};

const gempaTerkini = async (req, res) => {
  try {
    const response = await axios.get(
      "https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json"
    );

    res.status(200).json({
      status: "success",
      data: response.data
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
};

// Angin Kencang
const angin = async (req, res) => {
  try {
    // API OpenWeather untuk cuaca saat ini
    const { city } = req.query;

    if (!city) {
      return res.status(200).json({
        status: "success",
        message:
          "Gunakan parameter ?city=nama_kota untuk mengecek angin kencang pada wilayah tertentu",
        example: "/api/disaster/angin?city=jakarta",
      });
    }
    
    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        params: {
          q: city,  // bisa diganti berdasarkan input
          appid: process.env.WEATHER_API_KEY,
          units: "metric",
        },
      }
    );

    const windSpeed = response.data.wind.speed;  // kecepatan angin dalam m/s

    if (windSpeed > 5.56) { // lebih dari 20 km/h = 5.56 m/s
      res.status(200).json({
        status: "success",
        city: response.data.name,
        wind_speed: windSpeed,
        warning: "Angin Kencang",
      });
    } else {
      res.status(200).json({
        status: "success",
        wind_speed: windSpeed,
        warning: "Angin Normal",
      });
    }
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Kota tidak ditemukan atau API error",
    });
  }
};

// Prakiraan cuaca

const prakiraanCuaca = async (req, res) => {
  try {
    const { city } = req.query;

    if (!city) {
      return res.status(400).json({
        status: "error",
        message: "Parameter city wajib diisi",
        example: "/api/prakiraan-cuaca?city=jakarta"
      });
    }

    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/forecast",
      {
        params: {
          q: city,
          appid: process.env.WEATHER_API_KEY,
          units: "metric"
        }
      }
    );

    const forecast = response.data.list.slice(0, 5).map(item => ({
      datetime: item.dt_txt,
      temperature: item.main.temp,
      weather: item.weather[0].main,
      rain_mm: item.rain?.["3h"] || 0,
      wind_speed_ms: item.wind.speed
    }));

    res.status(200).json({
      status: "success",
      city: response.data.city.name,
      forecast,
      note: "Prakiraan cuaca 3-5 hari (interval 3 jam) berdasarkan OpenWeather"
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Gagal mengambil prakiraan cuaca"
    });
  }
};

//HUJAN
const hujan = async (req, res) => {
  try {
    const { city } = req.query;

    if (!city) {
      return res.status(400).json({
        status: "error",
        message: "Parameter city wajib diisi",
        example: "/api/hujan?city=bogor"
      });
    }

    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        params: {
          q: city,
          appid: process.env.WEATHER_API_KEY,
          units: "metric"
        }
      }
    );

    const rain1h = response.data.rain?.["1h"] || 0;

    let intensity = "TIDAK HUJAN";
    if (rain1h >= 20) intensity = "HUJAN LEBAT";
    else if (rain1h >= 5) intensity = "HUJAN SEDANG";
    else if (rain1h > 0) intensity = "HUJAN RINGAN";

    res.status(200).json({
      status: "success",
      city: response.data.name,
      rain_1h_mm: rain1h,
      intensity,
      note: "Intensitas hujan berdasarkan data 1 jam terakhir"
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Gagal mengambil data hujan"
    });
  }
};

module.exports = {
  tsunamiTerkini,
  gempaTerkini,
  angin,
  prakiraanCuaca,
  hujan
};
