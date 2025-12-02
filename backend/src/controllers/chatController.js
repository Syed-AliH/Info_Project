const Message = require('../models/Message');
const logService = require('../services/logService');
const { getIo } = require('../services/socketService'); // <-- ADDED

// 1. Send Encrypted Message
const sendMessage = async (req, res) => {
  const { 
    receiverId, 
    ciphertext, 
    iv, 
    macTag, 
    nonce,
    sequenceNumber, 
    clientTimestamp,
    signature,
    isKeyExchange = false
  } = req.body;

  if (!receiverId || !ciphertext || !iv || !macTag || !nonce || !sequenceNumber || !clientTimestamp) {
    return res.status(400).json({ message: 'Missing required E2EE message fields.' });
  }

  try {
    const message = await Message.create({
      senderId: req.user._id, 
      receiverId,
      ciphertext,
      iv,
      macTag,
      nonce,
      sequenceNumber,
      clientTimestamp,
      signature: signature || '',
      isKeyExchange
    });
    
    logService.logMetadataAccess(req.user._id, 'SendMessage', `Message:${message._id}`, { recipient: receiverId, isKeyExchange });
    
    // CRITICAL: Real-time message relay using Socket.io <-- MODIFIED
    const io = getIo();
    
    // The message data being sent is the *saved encrypted message* and its metadata.
    io.to(receiverId.toString()).emit('new_message', {
      ...message.toObject(),
      senderUsername: req.user.username // Add sender username for display
    });

    res.status(201).json({ messageId: message._id, serverTimestamp: message.createdAt });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to send message.' });
  }
};

// 2. Get Unread/Latest Messages (unchanged, still needed for history loading)
// 2. Get Unread/Latest Messages for the logged-in user
const getMessages = async (req, res) => {
    const { contactId } = req.params;
    
    try {
      // Fetch messages where user is the sender OR the receiver
      const messages = await Message.find({
        $or: [
          { senderId: req.user._id, receiverId: contactId },
          { senderId: contactId, receiverId: req.user._id },
        ]
      })
      .sort({ createdAt: 1 }) // Order by server timestamp
      .limit(100); // Limit to a reasonable number
      
      logService.logMetadataAccess(req.user._id, 'GetMessages', `Contact:${contactId}`, { count: messages.length });
      
      // Server returns the encrypted messages and metadata.
      // Client is responsible for E2EE decryption, MAC check, and replay checks.
      res.json(messages);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Failed to retrieve messages.' });
    }
  };

module.exports = { sendMessage, getMessages };