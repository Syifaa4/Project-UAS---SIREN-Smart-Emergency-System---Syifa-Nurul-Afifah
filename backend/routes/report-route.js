const express = require("express");
const router = express.Router();
const reportController = require("../controllers/report.controller");
const authMiddleware = require("../middlewares/auth");
const roleMiddleware = require("../middlewares/role");

// ========== PUBLIC ROUTES ==========
// Get categories
router.get("/categories", async (req, res) => {
    try {
        // Simulasi data kategori
        const categories = [
            { id: 1, name: "Gempa Bumi" },
            { id: 2, name: "Tsunami" },
            { id: 3, name: "Banjir" },
            { id: 4, name: "Kebakaran" },
            { id: 5, name: "Angin Kencang/Topan" },
            { id: 6, name: "Tanah Longsor" },
            { id: 7, name: "Kecelakaan" },
            { id: 8, name: "Lainnya" }
        ];
        
        res.json({
            success: true,
            data: categories
        });
    } catch (err) {
        console.error("Get categories error:", err);
        res.status(500).json({
            success: false,
            message: "Failed to get categories"
        });
    }
});

// ========== USER ROUTES ==========
// User: Create report
router.post(
    "/",
    authMiddleware,
    roleMiddleware(["USER"]),
    reportController.createReport
);

// User: Get my reports
router.get(
    "/my-reports",
    authMiddleware,
    roleMiddleware(["USER"]),
    reportController.getMyReports
);

// User: Get report details
router.get(
    "/my-reports/:id",
    authMiddleware,
    roleMiddleware(["USER"]),
    reportController.getReportDetails
);

// ========== ADMIN ROUTES ==========
// Admin: Get all reports
router.get(
    "/",
    authMiddleware,
    roleMiddleware(["ADMIN"]),
    reportController.getAllReports
);

// Admin: Get report details
router.get(
    "/:id",
    authMiddleware,
    roleMiddleware(["ADMIN"]),
    reportController.getReportDetails
);

// Admin: Update report status
router.patch(
    "/:id/status",
    authMiddleware,
    roleMiddleware(["ADMIN"]),
    reportController.updateReportStatus
);

// Admin: Update confidence level
router.patch(
    "/:id/confidence",
    authMiddleware,
    roleMiddleware(["ADMIN"]),
    reportController.updateConfidence
);

module.exports = router;