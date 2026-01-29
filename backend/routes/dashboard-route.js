const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboard.controller");
const authMiddleware = require("../middlewares/auth");
const roleMiddleware = require("../middlewares/role");

router.get(
  "/stats",
  authMiddleware,
  roleMiddleware(["ADMIN", "RESPONDER"]),
  dashboardController.getStats
);

module.exports = router;
