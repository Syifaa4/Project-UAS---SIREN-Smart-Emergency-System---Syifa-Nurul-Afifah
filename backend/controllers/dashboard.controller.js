const util = require("util");
const db = require("../config/db");
const query = util.promisify(db.query).bind(db);

exports.getStats = async (req, res) => {
  try {
    const [[reportStats]] = await query(`
      SELECT 
        COUNT(*) AS total_reports,
        SUM(status = 'PENDING') AS pending,
        SUM(status = 'IN_PROGRESS') AS in_progress,
        SUM(status = 'RESOLVED') AS resolved
      FROM emergency_reports
    `);

    const [[userStats]] = await query(`
      SELECT 
        COUNT(*) AS total_users,
        SUM(is_active = TRUE) AS active_users
      FROM users
    `);

    res.json({
      status: "success",
      reports: reportStats,
      users: userStats
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
