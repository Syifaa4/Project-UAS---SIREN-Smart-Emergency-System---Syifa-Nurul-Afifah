const User = require("../models/user-model");

// ADMIN - lihat semua user
exports.getAllUsers = async (req, res) => {
  try {
    const [users] = await User.getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ADMIN - aktif / nonaktif user
exports.updateUserStatus = async (req, res) => {
  try {
    const { is_active } = req.body;

    await User.updateStatus(req.params.id, is_active);

    res.json({ message: "User status updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    await User.updateRole(req.params.id, role);
    res.json({ message: "User role updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
