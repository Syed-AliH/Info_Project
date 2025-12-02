const mongoose = require('mongoose');

const FileMetadataSchema = new mongoose.Schema({
  uploaderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  originalName: { type: String, required: true },
  // The path/name of the encrypted file stored on the server disk
  serverFileName: { type: String, required: true, unique: true }, 
  fileMimeType: { type: String, required: true },
  fileSize: { type: Number, required: true },

  // The ephemeral File Key, encrypted by the sender using the receiver's public key or session key.
  encryptedFileKey: { type: String, required: true }, 
  // Metadata for the encrypted file key (if wrapped with AES-GCM)
  keyIV: { type: String },
  keyMacTag: { type: String },
  
  signature: { type: String, required: true }, // Signature of the file hash/metadata
}, { timestamps: true });

module.exports = mongoose.model('FileMetadata', FileMetadataSchema);