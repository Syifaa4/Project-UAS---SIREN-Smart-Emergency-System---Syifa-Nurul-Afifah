const db = require("../config/db");
const util = require("util");
const query = util.promisify(db.query).bind(db);

const REPORT_TABLE = 'emergency_reports_new';

// CREATE REPORT 
exports.createReport = async (req, res) => {
    try {
        console.log('📝 Create report called');
        console.log('📦 Request body:', req.body);
        console.log('👤 User ID:', req.user?.id);
        
        const { category_id, description, severity_level, location_name } = req.body;
        const user_id = req.user?.id || 1; // Default ke user 1 jika tidak ada
        
        // Validasi input
        if (!category_id || !description) {
            return res.status(400).json({
                success: false,
                message: "Kategori dan deskripsi diperlukan"
            });
        }
        
        // Insert ke database 
        const [result] = await db.execute(
            `INSERT INTO ${REPORT_TABLE} 
            (user_id, category_id, description, severity_level, status, report_date)
            VALUES (?, ?, ?, ?, 'PENDING', NOW())`,
            [
                user_id,
                category_id,
                description,
                severity_level || 'MEDIUM'
            ]
        );
        
        console.log('✅ Report created, ID:', result.insertId);
        
        res.status(201).json({
            success: true,
            message: "Laporan berhasil dibuat",
            data: {
                id: result.insertId,
                category_id: category_id,
                description: description,
                status: 'PENDING',
                timestamp: new Date().toISOString()
            }
        });
        
    } catch (err) {
        console.error("❌ Create report error:", err.message);
        console.error("❌ Error code:", err.code);
        console.error("❌ Error sql:", err.sql);
        
        res.status(500).json({
            success: false,
            message: "Gagal membuat laporan",
            error: err.message
        });
    }
};

// GET ALL REPORTS (Admin only)
exports.getAllReports = async (req, res) => {
    try {
        const [reports] = await db.execute(
            `SELECT er.*, rc.name as category_name
             FROM ${REPORT_TABLE} er
             LEFT JOIN report_categories rc ON er.category_id = rc.id
             ORDER BY er.report_date DESC LIMIT 50`
        );
        
        res.json({
            success: true,
            count: reports.length,
            data: reports
        });
        
    } catch (err) {
        console.error("❌ Get all reports error:", err.message);
        res.status(500).json({
            success: false,
            message: "Gagal mengambil laporan",
            error: err.message
        });
    }
};

// GET MY REPORTS (User only) 
exports.getMyReports = async (req, res) => {
    try {
        const userId = req.user?.id || 1;
        
        const [reports] = await db.execute(
            `SELECT er.*, rc.name as category_name
             FROM ${REPORT_TABLE} er
             LEFT JOIN report_categories rc ON er.category_id = rc.id
             WHERE er.user_id = ? 
             ORDER BY er.report_date DESC`,
            [userId]
        );
        
        console.log(`📊 Found ${reports.length} reports for user ${userId}`);
        
        res.json({
            success: true,
            count: reports.length,
            data: reports
        });
        
    } catch (err) {
        console.error("❌ Get my reports error:", err.message);
        res.status(500).json({
            success: false,
            message: "Gagal mengambil laporan Anda",
            error: err.message
        });
    }
};

// GET REPORT DETAILS - FIXED untuk tabel baru
exports.getReportDetails = async (req, res) => {
    try {
        const reportId = req.params.id;
        
        // PAKAI TABEL BARU
        const [reports] = await db.execute(
            `SELECT er.*, rc.name as category_name 
             FROM ${REPORT_TABLE} er
             LEFT JOIN report_categories rc ON er.category_id = rc.id
             WHERE er.id = ?`,
            [reportId]
        );
        
        if (reports.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Laporan tidak ditemukan"
            });
        }
        
        res.json({
            success: true,
            data: reports[0]
        });
        
    } catch (err) {
        console.error("❌ Get report details error:", err);
        res.status(500).json({
            success: false,
            message: "Gagal mengambil detail laporan",
            error: err.message
        });
    }
};

// UPDATE REPORT STATUS
exports.updateReportStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const reportId = req.params.id;
        
        if (!status || !['PENDING', 'IN_PROGRESS', 'RESOLVED'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status harus: PENDING, IN_PROGRESS, atau RESOLVED"
            });
        }

        await db.execute(
            `UPDATE ${REPORT_TABLE} SET status = ?, updated_at = NOW() WHERE id = ?`,
            [status, reportId]
        );
        
        res.json({
            success: true,
            message: "Status laporan berhasil diupdate"
        });
        
    } catch (err) {
        console.error("❌ Update status error:", err);
        res.status(500).json({
            success: false,
            message: "Gagal update status",
            error: err.message
        });
    }
};

// UPDATE CONFIDENCE LEVEL 
exports.updateConfidence = async (req, res) => {
    try {
        const { confidence_level } = req.body;
        const reportId = req.params.id;
        
        if (!confidence_level || !['LOW', 'MEDIUM', 'HIGH'].includes(confidence_level)) {
            return res.status(400).json({
                success: false,
                message: "Confidence level harus: LOW, MEDIUM, atau HIGH"
            });
        }

        await db.execute(
            `UPDATE ${REPORT_TABLE} SET confidence_level = ?, updated_at = NOW() WHERE id = ?`,
            [confidence_level, reportId]
        );
        
        res.json({
            success: true,
            message: "Confidence level berhasil diupdate"
        });
        
    } catch (err) {
        console.error("❌ Update confidence error:", err);
        res.status(500).json({
            success: false,
            message: "Gagal update confidence level",
            error: err.message
        });
    }
};