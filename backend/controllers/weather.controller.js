const weatherApi = require("../config/weather");
const mapWeather = require("../models/weather-model");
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
          appid: process.env.WEATHER_API_KEY
        }
      }
    );

    const data = response.data;

    res.json({
      city: data.name,
      temperature: data.main.temp,
      humidity: data.main.humidity,
      wind_speed: data.wind.speed,
      weather: data.weather[0].description,
      condition: data.weather[0].main
    });
  } catch (err) {
    res.status(404).json({
      message: "City not found or weather unavailable"
    });
  }
};