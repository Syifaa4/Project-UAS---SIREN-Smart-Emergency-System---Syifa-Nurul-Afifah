const express = require("express");
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth");
const router = express.Router();

// Public routes
router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/logout", authController.logout);

// Protected route
router.get("/me", authMiddleware, (req, res) => {
    res.json({
        success: true,
        data: req.user
    });
});

module.exports = router;