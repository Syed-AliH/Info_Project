/**
 * useEncryption Hook
 * 
 * Provides encryption/decryption functionality for messages and files
 * with built-in replay protection and integrity verification.
 */

import { useState } from 'react';
import { cryptoService } from '../services/CryptoService';
import { validateIncomingMessage, validateMessageMetadata, getNextOutgoingSequence } from '../utils/replay-protection';
export function useEncryption() {
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Encrypt a message
   * 
   * @param plaintext - Message to encrypt
   * @param session - Current chat session
   * @param currentUserId - Your user ID
   * @returns Encrypted message with replay protection metadata
   */
  const encryptMessage = async (plaintext, session, currentUserId) => {
    try {
      setIsEncrypting(true);
      setError(null);
      if (!session.sessionKey) {
        throw new Error('No session key available - perform key exchange first');
      }

      // Get next sequence number
      const sequenceNumber = getNextOutgoingSequence(session);

      // Encrypt message
      const encryptedMessage = await cryptoService.encryptMessage(plaintext, session.sessionKey.key, currentUserId, session.participantId, sequenceNumber);
      console.log('✅ Message encrypted successfully');
      return encryptedMessage;
    } catch (err) {
      console.error('Encryption failed:', err);
      setError(err instanceof Error ? err.message : 'Encryption failed');
      return null;
    } finally {
      setIsEncrypting(false);
    }
  };

  /**
   * Decrypt a message
   * 
   * @param encryptedMsg - Encrypted message to decrypt
   * @param session - Current chat session
   * @param currentUserId - Your user ID
   * @param options - Optional flags:
   *   - skipReplayProtection: skip strict replay checks (useful for history)
   *   - skipStrictMetadata: relax metadata checks (tolerate missing nonce, etc. for legacy messages)
   * @returns Decrypted message
   */
  const decryptMessage = async (encryptedMsg, session, currentUserId, options = {}) => {
    const {
      skipReplayProtection = false,
      skipStrictMetadata = false,
    } = options;
    try {
      setIsDecrypting(true);
      setError(null);
      if (!session.sessionKey) {
        throw new Error('No session key available');
      }

      // Step 1: Validate message metadata
      if (!skipStrictMetadata) {
        if (!validateMessageMetadata(encryptedMsg, currentUserId)) {
          throw new Error('Invalid message metadata');
        }
      } else {
        // Relaxed checks for historical / legacy messages:
        if (!encryptedMsg.ciphertext || !encryptedMsg.iv || !encryptedMsg.authTag) {
          throw new Error('Invalid message metadata (missing ciphertext/iv/authTag)');
        }
      }

      // Step 2: Validate replay protection (only for live messages)
      if (!skipReplayProtection) {
        validateIncomingMessage(encryptedMsg, session);
        console.log('✅ Replay protection validated');
      }

      // Step 3: Decrypt message
      // GCM mode automatically verifies the authentication tag
      const plaintext = await cryptoService.decryptMessage(encryptedMsg, session.sessionKey.key);
      console.log('✅ Message decrypted and authenticated');
      return {
        plaintext,
        timestamp: encryptedMsg.timestamp,
        sequenceNumber: encryptedMsg.sequenceNumber,
        senderId: encryptedMsg.senderId,
        verified: true
      };
    } catch (err) {
      console.error('Decryption failed:', err);
      setError(err instanceof Error ? err.message : 'Decryption failed');
      return null;
    } finally {
      setIsDecrypting(false);
    }
  };

  /**
   * Encrypt a file
   * 
   * @param file - File to encrypt
   * @param session - Current chat session
   * @returns Encrypted file data
   */
  const encryptFile = async (file, session) => {
    try {
      setIsEncrypting(true);
      setError(null);
      if (!session.sessionKey) {
        throw new Error('No session key available');
      }
      const result = await cryptoService.encryptFile(file, session.sessionKey.key);
      console.log('✅ File encrypted successfully');

      // Convert to base64 for transmission
      return {
        encryptedData: arrayBufferToBase64(result.encryptedData),
        encryptedFileKey: arrayBufferToBase64(result.encryptedFileKey),
        iv: arrayBufferToBase64(result.iv),
        authTag: arrayBufferToBase64(result.authTag),
        fileName: result.fileName,
        fileType: result.fileType,
        fileSize: result.fileSize,
        timestamp: Date.now()
      };
    } catch (err) {
      console.error('File encryption failed:', err);
      setError(err instanceof Error ? err.message : 'File encryption failed');
      return null;
    } finally {
      setIsEncrypting(false);
    }
  };

  /**
   * Decrypt a file
   * 
   * @param encryptedFile - Encrypted file data
   * @param session - Current chat session
   * @returns Decrypted file as Blob
   */
  const decryptFile = async (encryptedFile, session) => {
    try {
      setIsDecrypting(true);
      setError(null);
      if (!session.sessionKey) {
        throw new Error('No session key available');
      }

      // Convert from base64
      const encryptedData = base64ToArrayBuffer(encryptedFile.encryptedData);
      const encryptedFileKey = base64ToArrayBuffer(encryptedFile.encryptedFileKey);
      const iv = new Uint8Array(base64ToArrayBuffer(encryptedFile.iv));
      const decryptedData = await cryptoService.decryptFile(encryptedData, encryptedFileKey, session.sessionKey.key, iv);
      console.log('✅ File decrypted successfully');

      // Create Blob from decrypted data
      return new Blob([decryptedData], {
        type: encryptedFile.fileType
      });
    } catch (err) {
      console.error('File decryption failed:', err);
      setError(err instanceof Error ? err.message : 'File decryption failed');
      return null;
    } finally {
      setIsDecrypting(false);
    }
  };
  return {
    isEncrypting,
    isDecrypting,
    error,
    encryptMessage,
    decryptMessage,
    encryptFile,
    decryptFile
  };
}

// Helper functions
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}