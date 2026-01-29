const ResponseLog = require("../models/response-model");

// RESPONDER - catat aksi
exports.createResponseLog = async (req, res) => {
  try {
    const { report_id, action, comment } = req.body;

    await ResponseLog.createLog({
      report_id,
      responder_id: req.user.id,
      action,
      comment
    });

    res.json({ message: "Response action logged" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// RESPONDER / ADMIN - lihat log per laporan
exports.getLogsByReport = async (req, res) => {
  try {
    const [logs] = await ResponseLog.getLogsByReport(req.params.report_id);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
