const multer = require('multer');
const path = require('path');
const fs = require('fs');
const FileMetadata = require('../models/FileMetaData');
const logService = require('../services/logService');

// Ensure the storage directory existsuploads
const uploadDir = path.join(__dirname, '..', '..', '', 'encrypted');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir); // Store files in the 'uploads/encrypted' folder
    },
    filename: (req, file, cb) => {
        // Use a unique server-side filename (e.g., UUID or timestamp+hash)
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix);
    }
});

const upload = multer({ storage: storage });


// 1. Encrypted File Upload (Handler)
const uploadFile = (req, res) => {
    // Multer handles the file storage, now we save the metadata.
    if (!req.file) {
        return res.status(400).json({ message: 'Encrypted file data is missing.' });
    }

    const {
        receiverId,
        originalName,
        encryptedFileKey, // The key to decrypt the file, which is itself encrypted
        keyIV,
        keyMacTag,
        signature
    } = req.body;

    if (!receiverId || !encryptedFileKey || !originalName || !signature) {
        // Clean up the uploaded file if metadata is missing
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ message: 'Missing required file metadata (key, receiver, signature, etc.).' });
    }

    try {
        const metadata = new FileMetadata({
            uploaderId: req.user._id,
            receiverId,
            originalName,
            serverFileName: req.file.filename,
            fileMimeType: req.file.mimetype,
            fileSize: req.file.size,
            encryptedFileKey,
            keyIV,
            keyMacTag,
            signature,
        });

        metadata.save();
        
        logService.logMetadataAccess(req.user._id, 'UploadFile', `File:${metadata._id}`, { recipient: receiverId, size: req.file.size });

        res.status(201).json({
            fileId: metadata._id,
            message: 'File uploaded and metadata saved. File is stored encrypted.'
        });
    } catch (error) {
        console.error("Error saving file metadata:", error);
        fs.unlinkSync(req.file.path); // Cleanup on error
        res.status(500).json({ message: 'Failed to save file metadata.' });
    }
};

// 2. Download Encrypted File and Metadata
const downloadFile = async (req, res) => {
    const { fileId } = req.params;

    try {
        const metadata = await FileMetadata.findById(fileId);

        if (!metadata) {
            return res.status(404).json({ message: 'File not found.' });
        }
        
        // Authorization Check: Only sender or receiver can download (Server-side metadata access)
        const isAuthorized = metadata.uploaderId.equals(req.user._id) || metadata.receiverId.equals(req.user._id);

        if (!isAuthorized) {
            logService.logMetadataAccess(req.user._id, 'AttemptDownload', `File:${fileId}`, { authorized: false, reason: 'Access Denied' });
            return res.status(403).json({ message: 'Access denied to this file.' });
        }
        
        logService.logMetadataAccess(req.user._id, 'AttemptDownload', `File:${fileId}`, { authorized: true });

        const filePath = path.join(uploadDir, metadata.serverFileName);

        // 1. Send the file data (opaque ciphertext)
        // 2. Send the metadata (encrypted key)
        res.set({
            'Content-Type': metadata.fileMimeType,
            'Content-Disposition': `attachment; filename="${metadata.originalName}.encrypted"`, // IMPORTANT: Suggest encrypted filename
            'X-Encrypted-File-Metadata': JSON.stringify({
                encryptedFileKey: metadata.encryptedFileKey,
                keyIV: metadata.keyIV,
                keyMacTag: metadata.keyMacTag,
                signature: metadata.signature
            })
        });

        res.sendFile(filePath);
        
    } catch (error) {
        console.error("Error serving file:", error);
        res.status(500).json({ message: 'Failed to retrieve file.' });
    }
};

module.exports = {
    upload: upload.single('encryptedFile'), // Multer middleware
    uploadFile,
    downloadFile
};