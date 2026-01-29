const express = require("express");
const userController = require("../controllers/user.controller");
const authMiddleware = require("../middlewares/auth");
const roleMiddleware = require("../middlewares/role");

const router = express.Router();

// ADMIN - lihat semua user
router.get(
  "/",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  userController.getAllUsers
);

// ADMIN - aktif / nonaktif user
router.patch(
  "/:id/status",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  userController.updateUserStatus
);

router.patch(
  "/:id/role",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  userController.updateUserRole
);

module.exports = router;
