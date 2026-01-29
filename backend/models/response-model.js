const db = require("../config/db");



const createLog = (log) => {
  return query(
    `INSERT INTO response_logs 
    (report_id, responder_id, action, comment)
    VALUES (?,?,?,?)`,
    [
      log.report_id,
      log.responder_id,
      log.action,
      log.comment || null
    ]
  );
};

const getLogsByReport = (reportId) => {
  return query(
    `SELECT rl.*, u.name 
     FROM response_logs rl
     JOIN users u ON rl.responder_id = u.id
     WHERE rl.report_id = ?`,
    [reportId]
  );
};

module.exports = {
  createLog,
  getLogsByReport
};