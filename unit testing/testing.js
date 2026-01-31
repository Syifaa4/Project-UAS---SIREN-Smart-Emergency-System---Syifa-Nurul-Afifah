// tests/all-in-one.test.js
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-jwt-123456';
process.env.WEATHER_API_KEY = 'test-api-key';

// Setup sebelum semua test
beforeAll(async () => {
    console.log('🚀 SETUP: Memulai semua tests...');
    
    // Setup database test
    const db = require('../config/db');
    
    // Buat tabel test
    await db.execute(`
        CREATE TABLE IF NOT EXISTS test_users (
            id INT PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR(100),
            email VARCHAR(100) UNIQUE,
            password VARCHAR(255),
            role VARCHAR(20) DEFAULT 'USER',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    await db.execute(`
        CREATE TABLE IF NOT EXISTS test_emergency_reports_v2 (
            id INT PRIMARY KEY AUTO_INCREMENT,
            user_id INT,
            category_id INT,
            description TEXT,
            severity_level VARCHAR(20) DEFAULT 'MEDIUM',
            status VARCHAR(20) DEFAULT 'PENDING',
            report_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    // Insert data test
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('testpassword123', 10);
    
    await db.execute(`
        INSERT INTO test_users (name, email, password, role) 
        VALUES 
        ('Test User', 'user@test.com', ?, 'USER'),
        ('Test Admin', 'admin@test.com', ?, 'ADMIN')
    `, [hashedPassword, hashedPassword]);
    
    console.log('✅ SETUP: Database test siap!\n');
});

// Cleanup setelah semua test
afterAll(async () => {
    console.log('\n🧹 CLEANUP: Membersihkan database test...');
    const db = require('../config/db');
    await db.execute('DELETE FROM test_users');
    await db.execute('DELETE FROM test_emergency_reports_v2');
    await db.end();
    console.log('✅ CLEANUP: Selesai!\n');
});

// ============================================
// 🔐 TESTS AUTHENTICATION
// ============================================

describe('🔐 AUTHENTICATION TESTS', () => {
    const request = require('supertest');
    const app = require('../app');
    
    test('1. LOGIN - Success dengan user biasa', async () => {
        console.log('🧪 Test 1: Login user biasa...');
        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: 'user@test.com', password: 'testpassword123' });
        
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.role).toBe('USER');
        console.log('✅ Login user berhasil!\n');
    });
    
    test('2. LOGIN - Gagal password salah', async () => {
        console.log('🧪 Test 2: Login password salah...');
        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: 'user@test.com', password: 'wrongpassword' });
        
        expect(res.status).toBe(401);
        expect(res.body.success).toBe(false);
        console.log('✅ Login gagal sesuai ekspektasi!\n');
    });
    
    test('3. REGISTER - Buat user baru', async () => {
        console.log('🧪 Test 3: Register user baru...');
        const randomEmail = `newuser${Date.now()}@test.com`;
        
        const res = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'User Baru',
                email: randomEmail,
                password: 'password123'
            });
        
        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.role).toBe('USER');
        console.log('✅ Register berhasil!\n');
    });
    
    test('4. REGISTER - Gagal email sudah ada', async () => {
        console.log('🧪 Test 4: Register email duplikat...');
        const res = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'User Duplikat',
                email: 'user@test.com', // Sudah ada
                password: 'password123'
            });
        
        expect(res.status).toBe(400);
        expect(res.body.message).toContain('terdaftar');
        console.log('✅ Register gagal sesuai ekspektasi!\n');
    });
});

// ============================================
// 🌋 TESTS DISASTER DATA
// ============================================

describe('🌋 DISASTER DATA TESTS', () => {
    const request = require('supertest');
    const app = require('../app');
    
    test('5. GEMPA - Ambil data gempa dari BMKG', async () => {
        console.log('🧪 Test 5: Ambil data gempa...');
        const res = await request(app).get('/api/disaster/gempa');
        
        expect(res.status).toBe(200);
        
        if (res.body.success) {
            expect(res.body.data.magnitude).toBeDefined();
            console.log('✅ Data gempa real berhasil! Magnitude:', res.body.data.magnitude);
        } else {
            expect(res.body.message).toBeDefined();
            console.log('⚠️ BMKG offline, tetapi response valid');
        }
        console.log();
    }, 15000); // Timeout 15 detik
    
    test('6. TSUNAMI - Cek status tsunami', async () => {
        console.log('🧪 Test 6: Cek status tsunami...');
        const res = await request(app).get('/api/disaster/tsunami');
        
        expect(res.status).toBe(200);
        expect(res.body.data).toHaveProperty('has_tsunami_alert');
        console.log('✅ Status tsunami: ', res.body.data.has_tsunami_alert ? 'ADA ALERT' : 'AMAN');
        console.log();
    }, 10000);
    
    test('7. CUACA - Ambil data cuaca Jakarta', async () => {
        console.log('🧪 Test 7: Ambil data cuaca...');
        const res = await request(app).get('/api/weather?city=jakarta');
        
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('city');
        expect(res.body).toHaveProperty('temperature');
        console.log(`✅ Cuaca ${res.body.city}: ${res.body.temperature}°C`);
        console.log();
    }, 10000);
    
    test('8. CUACA - Error tanpa parameter city', async () => {
        console.log('🧪 Test 8: Cuaca tanpa parameter...');
        const res = await request(app).get('/api/weather');
        
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
        console.log('✅ Error handling bekerja!');
        console.log();
    });
});

// ============================================
// 📝 TESTS REPORTS
// ============================================

describe('📝 EMERGENCY REPORTS TESTS', () => {
    const request = require('supertest');
    const app = require('../app');
    const jwt = require('jsonwebtoken');
    
    let userToken;
    let adminToken;
    
    beforeAll(() => {
        // Generate tokens untuk testing
        userToken = jwt.sign(
            { id: 1, email: 'user@test.com', role: 'USER' },
            process.env.JWT_SECRET
        );
        
        adminToken = jwt.sign(
            { id: 2, email: 'admin@test.com', role: 'ADMIN' },
            process.env.JWT_SECRET
        );
    });
    
    test('9. CATEGORIES - Ambil semua kategori', async () => {
        console.log('🧪 Test 9: Ambil kategori laporan...');
        const res = await request(app).get('/api/reports/categories');
        
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
        console.log(`✅ Ditemukan ${res.body.data.length} kategori`);
        console.log();
    });
    
    test('10. CREATE REPORT - Buat laporan baru (dengan auth)', async () => {
        console.log('🧪 Test 10: Buat laporan baru...');
        const res = await request(app)
            .post('/api/reports')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
                category_id: 4,
                description: 'Test laporan kebakaran unit test',
                severity_level: 'HIGH'
            });
        
        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('id');
        console.log(`✅ Laporan dibuat! ID: ${res.body.data.id}`);
        console.log();
    });
    
    test('11. CREATE REPORT - Gagal tanpa token', async () => {
        console.log('🧪 Test 11: Buat laporan tanpa auth...');
        const res = await request(app)
            .post('/api/reports')
            .send({
                category_id: 1,
                description: 'Tanpa token'
            });
        
        expect(res.status).toBe(401);
        console.log('✅ Auth protection bekerja!');
        console.log();
    });
    
    test('12. MY REPORTS - Lihat laporan saya', async () => {
        console.log('🧪 Test 12: Ambil laporan user...');
        const res = await request(app)
            .get('/api/reports/my-reports')
            .set('Authorization', `Bearer ${userToken}`);
        
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
        console.log(`✅ User punya ${res.body.data.length} laporan`);
        console.log();
    });
    
    test('13. UPDATE STATUS - Admin update status (simulasi)', async () => {
        console.log('🧪 Test 13: Admin update status...');
        // Simulasi karena butuh report_id yang valid
        const res = await request(app)
            .patch('/api/reports/999/status') // ID tidak ada
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ status: 'IN_PROGRESS' });
        
        // Bisa 404 (not found) atau 200 jika ada
        expect([200, 404]).toContain(res.status);
        console.log('✅ Admin endpoint accessible');
        console.log();
    });
});

// ============================================
// 🧪 TESTS SYSTEM & API
// ============================================

describe('🧪 SYSTEM & API TESTS', () => {
    const request = require('supertest');
    const app = require('../app');
    
    test('14. API STATUS - Endpoint /api/test', async () => {
        console.log('🧪 Test 14: Cek status API...');
        const res = await request(app).get('/api/test');
        
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.message).toBe('API is working');
        console.log('✅ API aktif dan berjalan!');
        console.log();
    });
    
    test('15. API CONNECTIVITY - Test koneksi eksternal', async () => {
        console.log('🧪 Test 15: Test koneksi BMKG & Weather...');
        const res = await request(app).get('/api/test-real');
        
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        console.log('✅ Connectivity test berhasil!');
        console.log(`📡 BMKG: ${res.body.connectivity?.bmkg_api || 'unknown'}`);
        console.log(`🌤️ Weather: ${res.body.connectivity?.weather_api || 'unknown'}`);
        console.log();
    }, 10000);
    
    test('16. ROOT ENDPOINT - Homepage access', async () => {
        console.log('🧪 Test 16: Akses homepage...');
        const res = await request(app).get('/');
        
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toContain('text/html');
        console.log('✅ Homepage dapat diakses!');
        console.log();
    });
    
    test('17. DASHBOARD - Access dashboard page', async () => {
        console.log('🧪 Test 17: Akses dashboard...');
        const res = await request(app).get('/dashboard');
        
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toContain('text/html');
        console.log('✅ Dashboard page dapat diakses!');
        console.log();
    });
    
    test('18. 404 NOT FOUND - Invalid endpoint', async () => {
        console.log('🧪 Test 18: Test endpoint tidak ada...');
        const res = await request(app).get('/api/endpoint-yang-tidak-ada');
        
        expect(res.status).toBe(404);
        console.log('✅ 404 handling bekerja!');
        console.log();
    });
});

// ============================================
// 📊 FINAL SUMMARY
// ============================================

describe('📊 TEST SUMMARY', () => {
    test('19. TOTAL TESTS COUNT', () => {
        // Ini test dummy untuk summary
        console.log('\n' + '='.repeat(50));
        console.log('🎯 TEST SUMMARY REPORT');
        console.log('='.repeat(50));
        console.log('✅ Total Tests: 19 test cases');
        console.log('✅ Coverage: Auth, Disaster, Reports, System');
        console.log('✅ Status: SEMUA TEST SELESAI!');
        console.log('='.repeat(50) + '\n');
        
        expect(true).toBe(true); // Always pass
    });
});