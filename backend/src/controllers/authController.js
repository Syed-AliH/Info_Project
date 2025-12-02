const User = require('../models/User');
const { hashPassword, verifyPassword } = require('../services/authService');
const logService = require('../services/logService');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

// Helper: generate a simple 6-digit 2FA code
const generateTwoFactorCode = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// 1. Register User (with Public Key)
// NOTE: After registration, the user is NOT logged in automatically.
// They must perform a separate login (with 2FA) to access the dashboard.
const registerUser = async (req, res) => {
  const { username, password, publicKey } = req.body;
  
  if (!username || !password) {
      return res.status(400).json({ message: 'Please provide username and password.' });
  }
  
  // publicKey is optional - can be set later after key generation
  // If not provided, use empty string as placeholder
  const userPublicKey = publicKey || '';

  const userExists = await User.findOne({ username });
  if (userExists) {
    return res.status(400).json({ message: 'User already exists.' });
  }
  
  try {
    const { passwordHash, salt } = await hashPassword(password);
    const user = await User.create({ username, passwordHash, salt, publicKey: userPublicKey });

    logService.logAuthAttempt(username, true, req.ip);
    res.status(201).json({
      _id: user._id,
      username: user.username,
      message: 'Registration successful. Please log in to continue.',
    });
  } catch (error) {
    console.error('Registration error:', error);
    // Provide more detailed error message
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: `Validation error: ${error.message}` });
    }
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Username already exists.' });
    }
    res.status(500).json({ message: `Registration failed: ${error.message || 'Unknown error'}` });
  }
};

// 2. Login User (step 1: password check + generate 2FA code)
const loginUser = async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    logService.logAuthAttempt(username, false, req.ip);
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  // Generate and store 2FA code (valid for 5 minutes)
  const code = generateTwoFactorCode();
  user.twoFactorCode = code;
  user.twoFactorExpires = new Date(Date.now() + 5 * 60 * 1000);
  await user.save();

  logService.logAuthAttempt(username, true, req.ip);
  logService.logTwoFactorEvent(user._id.toString(), 'ISSUED', { code });

  // For this project/demo, we return the code in the response so the user
  // can enter it in the 2FA form.
  res.json({
    _id: user._id,
    username: user.username,
    twoFactorRequired: true,
    twoFactorCode: code,
    message: 'Password verified. Enter the 2FA code to complete login.',
  });
};

// 3. Verify 2FA code (step 2: issue JWT on success)
const verifyTwoFactor = async (req, res) => {
  const { username, code } = req.body;

  const user = await User.findOne({ username });
  if (!user || !user.twoFactorEnabled) {
    return res.status(400).json({ message: '2FA not enabled or user not found.' });
  }

  if (!user.twoFactorCode || !user.twoFactorExpires) {
    return res.status(400).json({ message: 'No active 2FA challenge. Please login again.' });
  }

  const now = new Date();
  if (now > user.twoFactorExpires || user.twoFactorCode !== code) {
    logService.logTwoFactorEvent(user._id.toString(), 'FAILED', { code });
    return res.status(401).json({ message: 'Invalid or expired 2FA code.' });
  }

  // Clear 2FA challenge
  user.twoFactorCode = '';
  user.twoFactorExpires = null;
  await user.save();

  logService.logTwoFactorEvent(user._id.toString(), 'VERIFIED', {});

  res.json({
    _id: user._id,
    username: user.username,
    token: generateToken(user._id),
  });
};

// 3. Get Public Key of a user (for key exchange)
const getUserPublicKey = async (req, res) => {
    const { userId } = req.params;
    const user = await User.findById(userId).select('username publicKey');
    
    if (!user) {
        logService.logMetadataAccess(req.user._id, 'FetchPublicKey', `User:${userId}`, { result: 'Failed' });
        return res.status(404).json({ message: 'User not found.' });
    }
    
    // Server-side metadata access log
    logService.logMetadataAccess(req.user._id, 'FetchPublicKey', `User:${userId}`, { targetUsername: user.username, result: 'Success' });
    res.json({ _id: user._id, username: user.username, publicKey: user.publicKey });
};

// 4. Update user's public key (after client-side key generation)
const updatePublicKey = async (req, res) => {
  const { publicKey } = req.body;

  if (!publicKey) {
    return res.status(400).json({ message: 'Public key is required.' });
  }

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.publicKey = publicKey;
    await user.save();

    res.json({ message: 'Public key updated successfully.' });
  } catch (error) {
    console.error('Failed to update public key:', error);
    res.status(500).json({ message: 'Failed to update public key.' });
  }
};

// 5. List all other users (for contact list)
const listUsers = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } })
      .select('_id username publicKey createdAt updatedAt');

    res.json(users);
  } catch (error) {
    console.error('Failed to list users:', error);
    res.status(500).json({ message: 'Failed to list users.' });
  }
};

// 6. Store encrypted private key backup
const storeEncryptedPrivateKey = async (req, res) => {
  const { encryptedPrivateKey, privateKeyIV, privateKeySalt } = req.body;

  if (!encryptedPrivateKey || !privateKeyIV || !privateKeySalt) {
    return res.status(400).json({ message: 'Encrypted private key, IV, and salt are required.' });
  }

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.encryptedPrivateKey = encryptedPrivateKey;
    user.privateKeyIV = privateKeyIV;
    user.privateKeySalt = privateKeySalt;
    await user.save();

    res.json({ message: 'Encrypted private key stored securely.' });
  } catch (error) {
    console.error('Failed to store encrypted private key:', error);
    res.status(500).json({ message: 'Failed to store encrypted private key.' });
  }
};

// 7. Retrieve encrypted private key backup
const getEncryptedPrivateKey = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('encryptedPrivateKey privateKeyIV privateKeySalt');
    if (!user || !user.encryptedPrivateKey) {
      return res.status(404).json({ message: 'No private key backup found.' });
    }

    res.json({
      encryptedPrivateKey: user.encryptedPrivateKey,
      privateKeyIV: user.privateKeyIV,
      privateKeySalt: user.privateKeySalt,
    });
  } catch (error) {
    console.error('Failed to retrieve encrypted private key:', error);
    res.status(500).json({ message: 'Failed to retrieve encrypted private key.' });
  }
};

module.exports = { registerUser, loginUser, verifyTwoFactor, getUserPublicKey, updatePublicKey, listUsers, storeEncryptedPrivateKey, getEncryptedPrivateKey };