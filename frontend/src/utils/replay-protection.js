/**
 * Replay Protection Utilities
 * 
 * Implements multiple layers of replay attack protection:
 * 1. Sequence Numbers - Ensures messages arrive in order
 * 2. Timestamps - Prevents replay of old messages
 * 3. Nonce Tracking - Prevents duplicate message replay
 * 
 * These mechanisms protect against:
 * - Message reordering attacks
 * - Replay attacks (attacker resends old valid messages)
 * - Out-of-sequence message injection
 */

// Nonce cache for tracking seen nonces (prevents duplicates)
const seenNonces = new Map();

// Maximum allowed time difference (5 minutes)
const MAX_TIMESTAMP_DRIFT = 5 * 60 * 1000;

// Maximum messages to keep in nonce cache per session
const MAX_NONCE_CACHE_SIZE = 1000;

/**
 * Validate incoming message against replay attacks
 * 
 * Checks:
 * 1. Sequence number is exactly next expected (no gaps, no duplicates)
 * 2. Timestamp is within acceptable range (not too old, not too far in future)
 * 3. Nonce hasn't been seen before (prevents duplicate replay)
 * 
 * @param message - The encrypted message to validate
 * @param session - Current chat session state
 * @returns true if valid, throws error if replay detected
 */
export function validateIncomingMessage(message, session) {
  const errors = [];

  // 1. SEQUENCE NUMBER VALIDATION
  // Messages must arrive in strict sequential order
  const expectedSequence = session.incomingSequence + 1;
  if (message.sequenceNumber !== expectedSequence) {
    const error = {
      type: 'SEQUENCE_ERROR',
      expected: expectedSequence,
      received: message.sequenceNumber,
      message: `Sequence number mismatch. Expected ${expectedSequence}, got ${message.sequenceNumber}`
    };
    console.error('🚨 REPLAY ATTACK DETECTED - Sequence Error:', error);
    if (message.sequenceNumber < expectedSequence) {
      errors.push('Possible replay attack: old message with past sequence number');
    } else {
      errors.push('Possible message injection: future sequence number (messages may be missing)');
    }
  }

  // 2. TIMESTAMP VALIDATION
  // Message timestamp must be within acceptable range
  const now = Date.now();
  const timeDiff = Math.abs(now - message.timestamp);
  if (timeDiff > MAX_TIMESTAMP_DRIFT) {
    const error = {
      type: 'TIMESTAMP_EXPIRED',
      message: `Message timestamp too old or too far in future. Difference: ${timeDiff}ms`
    };
    console.error('🚨 REPLAY ATTACK DETECTED - Timestamp Error:', error);
    errors.push('Message timestamp outside acceptable range - possible replay attack');
  }

  // Additional check: message timestamp should not be before last message
  if (message.timestamp < session.lastActivity) {
    errors.push('Message timestamp is older than previous message - possible replay');
  }

  // 3. NONCE VALIDATION
  // Each message must have a unique nonce
  if (!validateNonce(session.sessionId, message.nonce)) {
    const error = {
      type: 'DUPLICATE_NONCE',
      message: 'Duplicate nonce detected - message already processed'
    };
    console.error('🚨 REPLAY ATTACK DETECTED - Duplicate Nonce:', error);
    errors.push('Duplicate nonce - exact message replay detected');
  }
  if (errors.length > 0) {
    throw new Error(`Replay protection validation failed:\n${errors.join('\n')}`);
  }
  return true;
}

/**
 * Update session state after successfully processing a message
 * 
 * CRITICAL: Only call this AFTER message has been successfully decrypted
 * and verified. This prevents state corruption from invalid messages.
 * 
 * @param session - Chat session to update
 * @param message - The validated message
 */
export function updateSessionAfterMessage(session, message) {
  return {
    ...session,
    incomingSequence: message.sequenceNumber,
    lastActivity: Math.max(session.lastActivity, message.timestamp)
  };
}

/**
 * Get next sequence number for outgoing message
 * 
 * @param session - Current chat session
 * @returns Next sequence number to use
 */
export function getNextOutgoingSequence(session) {
  return session.outgoingSequence + 1;
}

/**
 * Update session state after sending a message
 * 
 * @param session - Chat session to update
 */
export function updateSessionAfterSend(session) {
  return {
    ...session,
    outgoingSequence: session.outgoingSequence + 1,
    lastActivity: Date.now()
  };
}

/**
 * Validate nonce uniqueness
 * 
 * Tracks nonces per session to prevent duplicate message replay
 * 
 * @param sessionId - Session identifier
 * @param nonce - Nonce to validate
 * @returns true if nonce is unique, false if duplicate
 */
function validateNonce(sessionId, nonce) {
  // Get or create nonce set for this session
  let sessionNonces = seenNonces.get(sessionId);
  if (!sessionNonces) {
    sessionNonces = new Set();
    seenNonces.set(sessionId, sessionNonces);
  }

  // Check if nonce already seen
  if (sessionNonces.has(nonce)) {
    return false; // Duplicate nonce = replay attack
  }

  // Add nonce to seen set
  sessionNonces.add(nonce);

  // Limit cache size to prevent memory exhaustion
  if (sessionNonces.size > MAX_NONCE_CACHE_SIZE) {
    // Remove oldest nonces (simple approach: clear half the cache)
    const noncesArray = Array.from(sessionNonces);
    const toKeep = noncesArray.slice(-MAX_NONCE_CACHE_SIZE / 2);
    seenNonces.set(sessionId, new Set(toKeep));
  }
  return true;
}

/**
 * Clear nonce cache for a session
 * Call this when a session is closed or reset
 * 
 * @param sessionId - Session identifier
 */
export function clearSessionNonces(sessionId) {
  seenNonces.delete(sessionId);
}

/**
 * Clear all nonce caches
 * Call this on logout
 */
export function clearAllNonces() {
  seenNonces.clear();
}

/**
 * Initialize a new chat session with replay protection
 * 
 * @param sessionId - Unique session identifier
 * @param participantId - Other participant's ID
 * @returns New ChatSession object
 */
export function initializeChatSession(sessionId, participantId) {
  return {
    sessionId,
    participantId,
    sessionKey: null,
    keyExchangeStatus: 'PENDING',
    outgoingSequence: 0,
    incomingSequence: 0,
    lastActivity: Date.now()
  };
}

/**
 * Check if a session's key is expired
 * Sessions should periodically rotate keys for forward secrecy
 * 
 * @param session - Chat session to check
 * @param maxAge - Maximum age in milliseconds (default 24 hours)
 * @returns true if key should be rotated
 */
export function isSessionKeyExpired(session, maxAge = 24 * 60 * 60 * 1000) {
  if (!session.sessionKey) {
    return true;
  }
  const keyAge = Date.now() - session.sessionKey.createdAt;
  return keyAge > maxAge;
}

/**
 * Validate message metadata before decryption
 * This provides an early check before expensive crypto operations
 * 
 * @param message - Message to validate
 * @param currentUserId - Current user's ID
 * @returns true if metadata is valid
 */
export function validateMessageMetadata(message, currentUserId) {
  // Message must be addressed to current user
  if (message.recipientId !== currentUserId) {
    console.error('Message not addressed to current user');
    return false;
  }

  // Message must have required fields
  if (!message.ciphertext || !message.iv || !message.authTag) {
    console.error('Message missing required fields');
    return false;
  }

  // Nonce must be present
  if (!message.nonce) {
    console.error('Message missing nonce');
    return false;
  }

  // Sequence number must be positive
  if (message.sequenceNumber < 0) {
    console.error('Invalid sequence number');
    return false;
  }
  return true;
}