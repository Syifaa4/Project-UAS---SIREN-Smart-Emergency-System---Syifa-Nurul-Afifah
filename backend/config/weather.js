require("dotenv").config()
const axios = require("axios")

const weather = axios.create({
    baseURL: process.env.WEATHER_BASE_URL,
    params: {
        appid: process.env.WEATHER_API_KEY,
        units: "metric"
    },
    timeout: 5000
});

module.exports = weather