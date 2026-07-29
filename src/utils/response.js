exports.success = (data, message = '', status = 200) => ({
  data,
  message,
  status
});
 
exports.error = (message = '', status = 400, data = null) => ({
  data,
  message,
  status
});

// Helper functions for consistent response format
exports.successResponse = (res, message = '', data = null, status = 200) => {
  return res.status(status).json({
    data,
    message,
    status
  });
};

exports.errorResponse = (res, message = '', status = 400, data = null) => {
  return res.status(status).json({
    data,
    message,
    status
  });
};

// Helper function to get client IP address
exports.getClientIP = (req) => {
  return req.ip || 
         req.headers['x-forwarded-for'] || 
         req.headers['x-real-ip'] || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress || 
         (req.connection.socket ? req.connection.socket.remoteAddress : null) || 
         'unknown';
}; 