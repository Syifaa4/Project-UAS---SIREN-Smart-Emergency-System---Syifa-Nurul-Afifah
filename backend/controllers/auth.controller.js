const User = require("../models/user-model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db")

// Fungsi register - TETAP SAMA
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Nama, email, dan password diperlukan'
            });
        }
        
        if (email === 'adminsukses738@gmail.com') {
            return res.status(400).json({
                success: false,
                message: 'Email ini sudah terdaftar sebagai admin'
            });
        }
        
        const [existingUsers] = await db.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        
        if (existingUsers.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Email sudah terdaftar'
            });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        const role = 'USER';
        
        const [result] = await db.execute(
            'INSERT INTO users (name, email, password, role, created_at) VALUES (?, ?, ?, ?, NOW())',
            [name, email, hashedPassword, role]
        );
        
        const token = jwt.sign(
            { 
                id: result.insertId, 
                email, 
                role,
                name 
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        
        res.status(201).json({
            success: true,
            message: 'Registrasi berhasil',
            data: {
                id: result.insertId,
                name,
                email,
                role,
                token,
                redirectTo: '/user-dashboard'
            }
        });
        
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registrasi gagal',
            error: error.message
        });
    }
};

// ============================================
// FUNGSI LOGIN - YANG DIUBAH HANYA INI
// ============================================
// 🔥 GANTI FUNGSI LOGIN DENGAN INI SAJA:
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        console.log('🚨 LOGIN ATTEMPT:', email);
        
        // 1. CEK USER DI DATABASE - PASTI ADA
        const [users] = await db.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        
        if (users.length === 0) {
            console.log('❌ USER NOT FOUND');
            return res.status(401).json({
                success: false,
                message: 'Email tidak ditemukan'
            });
        }
        
        const user = users[0];
        console.log('👤 USER FOUND:', user.email);
        console.log('🔑 PASSWORD IN DB:', user.password);
        
        // 2. VERIFIKASI PASSWORD - SIMPLE VERSION
        let isValidPassword = false;
        
        // Jika password di database PLAIN TEXT
        if (!user.password.startsWith('$2a$') && !user.password.startsWith('$2b$')) {
            console.log('⚠️ PLAIN TEXT PASSWORD DETECTED');
            if (password === user.password) {
                isValidPassword = true;
                console.log('✅ PLAIN PASSWORD MATCH');
            }
        } 
        // Jika password di database HASHED
        else {
            console.log('🔐 HASHED PASSWORD DETECTED');
            const bcrypt = require('bcryptjs');
            isValidPassword = await bcrypt.compare(password, user.password);
        }
        
        if (!isValidPassword) {
            console.log('❌ PASSWORD MISMATCH');
            return res.status(401).json({
                success: false,
                message: 'Password salah'
            });
        }
        
        // 3. TENTUKAN ROLE
        let userRole = user.role || 'USER';
        if (email === 'adminsukses738@gmail.com') {
            userRole = 'ADMIN';
            console.log('👑 ADMIN ROLE SET');
        }
        
        // 4. GENERATE TOKEN
        const jwt = require('jsonwebtoken');
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: userRole,
                name: user.name || 'User'
            },
            process.env.JWT_SECRET || 'SEMS_SECRET_123',
            { expiresIn: '24h' }
        );
        
        console.log('🎉 LOGIN SUCCESS - Token generated');
        
        // 5. RESPONSE
        res.json({
            success: true,
            message: 'Login berhasil',
            data: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: userRole,
                token: token
            }
        });
        
    } catch (error) {
        console.error('💥 LOGIN ERROR:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error: ' + error.message
        });
    }
};

// Fungsi logout - TETAP SAMA
exports.logout = (req, res) => {
  res.json({ message: "Logout berhasil" });
};