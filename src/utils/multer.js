const multer = require('multer');
const path = require('path');
const messages = require('./messages');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Use environment variable for upload path, fallback to local uploads
    const uploadPath = process.env.UPLOAD_PATH || 'uploads/';
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/svg+xml',
    'image/webp',
    'image/heif',
    'image/heic'
  ];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(messages.ATTACHMENT_UPLOAD_ERROR));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// Error handling middleware for multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        status: 'Error',
        message: messages.ATTACHMENT_FILE_SIZE_ERROR
      });
    }
  }
  if (err.message === messages.ATTACHMENT_UPLOAD_ERROR) {
    return res.status(400).json({
      status: 'Error',
      message: messages.ATTACHMENT_UPLOAD_ERROR
    });
  }
  next(err);
};

module.exports = { upload, handleMulterError }; 