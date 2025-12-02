const express = require('express');
const { sendMessage, getMessages } = require('../controllers/chatController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

// Route for sending a new message (contains encrypted data and replay metadata)
router.post('/', protect, sendMessage);

// Route for fetching messages between the user and a specific contact
router.get('/:contactId', protect, getMessages);

module.exports = router;