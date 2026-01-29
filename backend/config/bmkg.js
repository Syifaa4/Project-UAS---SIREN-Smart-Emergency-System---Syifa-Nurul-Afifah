require("dotenv").config()
const axios = require("axios")

const bmkg = axios.create({
    baseURL: process.env.BMKG_GEMPA_URL,
    timeout: 5000
})

module.exports = bmkg