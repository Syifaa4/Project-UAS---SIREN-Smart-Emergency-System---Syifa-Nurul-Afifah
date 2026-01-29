const express = require("express");
const responseController = require("../controllers/response.controller");
const authMiddleware = require("../middlewares/auth");
const roleMiddleware = require("../middlewares/role");

const router = express.Router();

// RESPONDER - catat aksi
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["RESPONDER"]),
  responseController.createResponseLog
);

// RESPONDER / ADMIN - lihat log per laporan
router.get(
  "/:report_id",
  authMiddleware,
  roleMiddleware(["RESPONDER", "ADMIN"]),
  responseController.getLogsByReport
);

module.exports = router;
