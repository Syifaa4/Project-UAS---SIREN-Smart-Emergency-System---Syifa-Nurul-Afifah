const express = require("express");
const router = express.Router();
const bmkgController = require("../controllers/bmkg.controller");

// GET /api/bmkg
router.get("/", bmkgController.getGempa);

// GET /api/bmkg/tsunami
router.get("/tsunami", bmkgController.getTsunami);

// GET /api/bmkg/gempaterkini
router.get("/gempaTerkini", bmkgController.getGempaTerkini);

module.exports = router;
