const express = require("express");
const reportController = require("../controllers/report.controller");
const authMiddleware = require("../middlewares/auth");
const roleMiddleware = require("../middlewares/role");

const router = express.Router();

// USER - kirim laporan
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["USER"]),
  reportController.createReport
);

// RESPONDER / ADMIN - lihat semua laporan
router.get(
  "/",
  authMiddleware,
  roleMiddleware(["RESPONDER", "ADMIN"]),
  reportController.getAllReports
);

// RESPONDER - update status laporan
router.patch(
  "/:id/status",
  authMiddleware,
  roleMiddleware(["RESPONDER"]),
  reportController.updateReportStatus
);

// UPDATE CONFIDENCE (ADMIN)
router.patch(
  "/:id/confidence",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  reportController.updateConfidence
);

module.exports = router;
