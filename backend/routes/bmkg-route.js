const express = require("express");
const router = express.Router();
const bmkgController = require("../controllers/bmkg.controller");

// GET /api/bmkg - Data gempa terkini
router.get("/", bmkgController.getGempa);

// GET /api/bmkg/tsunami - Status tsunami
router.get("/tsunami", bmkgController.getTsunami);

// GET /api/bmkg/gempaterkini - Multiple earthquakes
router.get("/gempaterkini", bmkgController.getGempaTerkini);

module.exports = router;