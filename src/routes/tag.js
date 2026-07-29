const express = require('express');
const router = express.Router();
const tagController = require('../controllers/tagController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/list', authMiddleware, tagController.listTags);

module.exports = router; 