const express = require("express");
const weatherController = require("../controllers/weather.controller");
const authMiddleware = require("../middlewares/auth")
const router = express.Router();

router.get(
  "/:city",
  authMiddleware,
  weatherController.getWeatherByCity
);

module.exports = router;
