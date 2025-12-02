const express = require('express');
const { upload, uploadFile, downloadFile } = require('../controllers/fileController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

// The POST route uses the 'upload' middleware to handle the encrypted file data first
router.post('/upload', protect, upload, uploadFile);

// The GET route handles serving the encrypted file and its encrypted key metadata
router.get('/download/:fileId', protect, downloadFile);

module.exports = router;