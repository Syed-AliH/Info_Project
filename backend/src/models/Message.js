const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // Server only stores encrypted content (Ciphertext + required GCM metadata)
  ciphertext: { type: String, required: true }, 
  iv: { type: String, required: true },         
  macTag: { type: String, required: true },     // Authentication Tag (MAC)
  
  // Required for Replay Attack Protection (Constraint 2.1.6)
  nonce: { type: String, required: true },          // Client-generated nonce
  signature: { type: String, required: false, default: '' },  // Digital Signature of content+metadata (optional until signing enabled)
  sequenceNumber: { type: Number, required: true }, 
  clientTimestamp: { type: Number, required: true }, 
  
  isKeyExchange: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Message', MessageSchema);