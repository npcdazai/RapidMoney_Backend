const express = require('express');
const router = express.Router();
const { upload, handleMulterError } = require('../utils/multer');
const attachmentController = require('../controllers/attachmentController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/', authMiddleware, upload.array('attachment'), handleMulterError, attachmentController.upload);

module.exports = router; 