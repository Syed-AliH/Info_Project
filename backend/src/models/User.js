const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  // Secure password storage as required (salted + hashed)
  passwordHash: { type: String, required: true },
  salt: { type: String, required: true },

  // Stores the user's public key (RSA/ECC) for key exchange
  // Can be empty initially, updated after key generation
  publicKey: { type: String, required: false, default: '', select: true },

  // Encrypted private key backup (optional, stored as password-encrypted blob)
  encryptedPrivateKey: { type: String, default: '' },
  privateKeyIV: { type: String, default: '' },
  privateKeySalt: { type: String, default: '' },

  // Basic 2FA (one-time 6-digit code) for bonus requirement
  twoFactorEnabled: { type: Boolean, default: true },
  twoFactorCode: { type: String, default: '' },
  twoFactorExpires: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);