const db = require("../config/db");


const createReport = (data) => {
  return query(
    `INSERT INTO emergency_reports 
    (user_id, category_id, location_id, description, severity_level, status, confidence_level)
    VALUES (?,?,?,?,?,'PENDING','LOW')`,
    [
      data.user_id,
      data.category_id,
      data.location_id,
      data.description,
      data.severity_level
    ]
  );
};

const getAllReports = () => {
  return query(
    `SELECT er.*, u.name 
     FROM emergency_reports er
     JOIN users u ON er.user_id = u.id`
  );
};

const getReportById = (id) => {
  return query(
    "SELECT * FROM emergency_reports WHERE id = ?",
    [id]
  );
};

const updateStatus = (id, status) => {
  return query(
    "UPDATE emergency_reports SET status = ? WHERE id = ?",
    [status, id]
  );
};

const updateConfidence = (id, confidence) => {
  return query(
    "UPDATE emergency_reports SET confidence_level = ? WHERE id = ?",
    [confidence, id]
  );
};

module.exports = {
  createReport,
  getAllReports,
  getReportById,
  updateStatus,
  updateConfidence
};