module.exports = (roles = []) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        
        // Jika admin, bisa akses semua
        if (req.user.role === 'ADMIN') {
            return next();
        }
        
        // Check jika role user ada dalam list yang diizinkan
        if (roles.includes(req.user.role)) {
            return next();
        }
        
        res.status(403).json({
            success: false,
            message: 'You do not have permission to access this resource'
        });
    };
};