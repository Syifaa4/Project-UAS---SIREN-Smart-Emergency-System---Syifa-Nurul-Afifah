// models/user-model.js
const db = require("../config/db");
const util = require("util");
const query = util.promisify(db.query).bind(db);

const User = {
  // Create user
  createUser: (data) => {
    return query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [data.name, data.email, data.password, data.role || "USER"]
    );
  },
  
  // Find by email
  findByEmail: (email) => {
    return query("SELECT * FROM users WHERE email = ?", [email]);
  },
  
  // Get all users
  getAllUsers: () => {
    return query("SELECT id, name, email, role, trust_level, is_active, created_at FROM users");
  },
  
  // Update status
  updateStatus: (id, status) => {
    return query(
      "UPDATE users SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [status, id]
    );
  },
  
  // Update role
  updateRole: (id, role) => {
    return query(
      "UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [role, id]
    );
  },
  
  // Update trust level
  updateTrustLevel: (id, trustLevel) => {
    return query(
      "UPDATE users SET trust_level = ? WHERE id = ?",
      [trustLevel, id]
    );
  }
};

module.exports = User;