const NodeCache = require("node-cache");

// Cache configuration - SIMPLEST WORKING VERSION
const cache = new NodeCache({ 
    stdTTL: 300, // 5 minutes
    checkperiod: 60
});

console.log("✅ Cache system initialized - Simple mode");

module.exports = cache;