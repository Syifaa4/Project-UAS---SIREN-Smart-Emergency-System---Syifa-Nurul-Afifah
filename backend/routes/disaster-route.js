const express = require("express");
const router = express.Router();
const disasterController = require("../controllers/disaster.controller");
require("../controllers/disaster.controller");

//gempa terkini
router.get("/gempa", disasterController.gempaTerkini);
// tsunami terkini
router.get("/tsunami", disasterController.tsunamiTerkini);

// Angin Kencang
router.get("/angin", disasterController.angin);

// prakiran cuaca
router.get("/prakiraanCuaca", disasterController.prakiraanCuaca);

//hujan
router.get("/hujan", disasterController.hujan);

module.exports = router;
