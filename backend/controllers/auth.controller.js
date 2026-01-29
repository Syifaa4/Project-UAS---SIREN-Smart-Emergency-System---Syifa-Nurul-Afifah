const User = require("../models/user-model");  // Deklarasikan hanya sekali
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Fungsi register
exports.register = async (req, res) => {
  const { username, email, password, role } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: "Data tidak lengkap" });
  }

  const existing = await User.findByEmail(email);
  if (existing.length > 0) {
    return res.status(400).json({ message: "Email sudah terdaftar" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await User.createUser({
    username,
    email,
    password: hashedPassword,
    role: role || "USER"
  });

  res.json({ message: "Registrasi berhasil" });
};

// Fungsi login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  const users = await User.findByEmail(email);
  if (users.length === 0) {
    return res.status(401).json({ message: "Email atau password salah" });
  }

  const user = users[0];
  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).json({ message: "Email atau password salah" });
  }

  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });

  res.json({
    token,
    role: user.role,
    username: user.username
  });
};

// Fungsi untuk melihat data user yang login
exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);  // Mengambil user berdasarkan ID dari token JWT

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    res.json({
      username: user.username,
      email: user.email,
      role: user.role
    });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Fungsi logout
exports.logout = (req, res) => {
  res.json({ message: "Logout berhasil" });
};
