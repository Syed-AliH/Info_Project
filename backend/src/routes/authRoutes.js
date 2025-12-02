const express = require('express');
const { registerUser, loginUser, verifyTwoFactor, getUserPublicKey, updatePublicKey, listUsers, storeEncryptedPrivateKey, getEncryptedPrivateKey } = require('../controllers/authController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/verify-2fa', verifyTwoFactor);

// Endpoint to retrieve a public key for a contact (needed for Key Exchange)
router.get('/public-key/:userId', protect, getUserPublicKey);
router.put('/public-key', protect, updatePublicKey);

// List all other users (contacts)
router.get('/users', protect, listUsers);

// Encrypted private key backup endpoints
router.put('/private-key', protect, storeEncryptedPrivateKey);
router.get('/private-key', protect, getEncryptedPrivateKey);

module.exports = router;