const Report = require("../models/report-model");

// CREATE REPORT
exports.createReport = (req, res) => {
  Report.createReport(req.body, (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ message: "Report created" });
  });
};

// GET ALL REPORTS
exports.getAllReports = (req, res) => {
  Report.getAllReports((err, reports) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(reports);
  });
};

// UPDATE STATUS
exports.updateReportStatus = (req, res) => {
  const { status } = req.body;

  Report.updateStatus(req.params.id, status, (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Report status updated" });
  });
};

// DETAIL REPORT
exports.getReportById = async (req, res) => {
  try {
    const [rows] = await Report.getReportById(req.params.id);
    if (!rows.length) {
      return res.status(404).json({ message: "Report not found" });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE CONFIDENCE
exports.updateConfidence = async (req, res) => {
  try {
    const { confidence_level } = req.body;
    await Report.updateConfidence(req.params.id, confidence_level);
    res.json({ message: "Confidence level updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
