const logger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl;
  const ip = req.ip || req.connection.remoteAddress;
  
  console.log(`📝 ${timestamp} - ${ip} - ${method} ${url}`);
  
  // Log body untuk POST/PUT/PATCH (kecuali password)
  if (['POST', 'PUT', 'PATCH'].includes(method) && req.body) {
    const safeBody = { ...req.body };
    if (safeBody.password) safeBody.password = '***HIDDEN***';
    if (safeBody.token) safeBody.token = '***HIDDEN***';
    console.log(`📦 Request Body:`, JSON.stringify(safeBody, null, 2));
  }
  
  next();
};

module.exports = logger;