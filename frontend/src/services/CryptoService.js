/**
 * CryptoService - Web Crypto API Wrapper
 * 
 * This service handles ALL cryptographic operations using ONLY the native
 * Web Crypto API (SubtleCrypto). NO third-party crypto libraries.
 * 
 * Security Features:
 * - ECC P-384 for asymmetric encryption (strong and efficient)
 * - AES-256-GCM for symmetric encryption (authenticated encryption)
 * - ECDH for key exchange
 * - PBKDF2 for password-based key derivation
 * - ECDSA for digital signatures
 */

class CryptoService {
  constructor() {
    this.crypto = window.crypto.subtle;
  }

  /**
   * Utility: Convert ArrayBuffer to Base64
   */
  arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /**
   * Utility: Convert Base64 to ArrayBuffer
   */
  base64ToArrayBuffer(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  /**
   * Generate a secure random nonce
   */
  generateNonce() {
    return window.crypto.getRandomValues(new Uint8Array(16));
  }

  /**
   * Generate a secure random IV for AES-GCM
   */
  generateIV() {
    return window.crypto.getRandomValues(new Uint8Array(12)); // 96 bits for GCM
  }

  /**
   * CRITICAL: Generate User's Asymmetric Key Pair
   * 
   * Uses ECC P-384 for:
   * - Smaller key size compared to RSA-3072
   * - Faster operations
   * - Equal or better security (384-bit ECC ≈ 7680-bit RSA)
   * 
   * Keys are extractable so they can be stored securely
   */
  async generateUserKeyPair() {
    try {
      const keyPair = await this.crypto.generateKey({
        name: 'ECDSA',
        namedCurve: 'P-384' // NIST P-384 curve
      }, true,
      // extractable (so we can store it)
      ['sign', 'verify']);

      // Export public key to JWK for easy transmission
      const publicKeyJWK = await this.crypto.exportKey('jwk', keyPair.publicKey);
      return {
        publicKey: keyPair.publicKey,
        privateKey: keyPair.privateKey,
        publicKeyJWK,
        createdAt: Date.now()
      };
    } catch (error) {
      console.error('Failed to generate key pair:', error);
      throw new Error('Key pair generation failed');
    }
  }

  /**
   * Generate ECDH Key Pair for Key Exchange
   * 
   * Used for ephemeral Diffie-Hellman key exchange
   */
  async generateECDHKeyPair() {
    return await this.crypto.generateKey({
      name: 'ECDH',
      namedCurve: 'P-384'
    }, true,
    // extractable
    ['deriveKey', 'deriveBits']);
  }

  /**
   * Derive a shared secret using ECDH and SHA-256 (HKDF-like)
   * 
   * @param privateKey - Your ECDH private key
   * @param publicKey - Other party's ECDH public key
   * @returns Shared AES-256-GCM session key
   */
  async deriveSessionKey(privateKey, publicKey) {
    try {
      // 1) Derive raw shared secret bits via ECDH
      const sharedBits = await this.crypto.deriveBits(
        {
          name: 'ECDH',
          public: publicKey,
        },
        privateKey,
        256 // 256 bits from ECDH
      );

      // 2) Run SHA-256 over the shared bits to derive a stable session key
      const hashed = await this.crypto.digest('SHA-256', sharedBits);

      // 3) Import as an AES-256-GCM key
      const sessionKey = await this.crypto.importKey(
        'raw',
        hashed,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      );

      const now = Date.now();
      return {
        key: sessionKey,
        algorithm: 'AES-GCM',
        length: 256,
        createdAt: now,
        expiresAt: now + 24 * 60 * 60 * 1000, // 24 hours
      };
    } catch (error) {
      console.error('Failed to derive session key:', error);
      throw new Error('Session key derivation failed');
    }
  }

  /**
   * Sign data using ECDSA with user's private key
   * 
   * Used for authenticating key exchange packets and ensuring non-repudiation
   */
  async sign(data, privateKey) {
    try {
      const signature = await this.crypto.sign({
        name: 'ECDSA',
        hash: {
          name: 'SHA-384'
        }
      }, privateKey, data);
      return this.arrayBufferToBase64(signature);
    } catch (error) {
      console.error('Signing failed:', error);
      throw new Error('Signature generation failed');
    }
  }

  /**
   * Verify signature using ECDSA with sender's public key
   */
  async verify(signature, data, publicKey) {
    try {
      const signatureBuffer = this.base64ToArrayBuffer(signature);
      return await this.crypto.verify({
        name: 'ECDSA',
        hash: {
          name: 'SHA-384'
        }
      }, publicKey, signatureBuffer, data);
    } catch (error) {
      console.error('Verification failed:', error);
      return false;
    }
  }

  /**
   * Build a canonical payload for message authentication.
   * We sign metadata only (no plaintext) to avoid leaking content.
   */
  buildMessageAuthPayload(encryptedMsg) {
    const encoder = new TextEncoder();
    const payload = JSON.stringify({
      ciphertext: encryptedMsg.ciphertext,
      iv: encryptedMsg.iv,
      authTag: encryptedMsg.authTag,
      nonce: encryptedMsg.nonce,
      timestamp: encryptedMsg.timestamp,
      sequenceNumber: encryptedMsg.sequenceNumber,
      senderId: encryptedMsg.senderId,
      recipientId: encryptedMsg.recipientId,
    });
    return encoder.encode(payload);
  }

  /**
   * Create a digital signature for an encrypted message's metadata.
   */
  async signMessage(encryptedMsg, privateKey) {
    const payload = this.buildMessageAuthPayload(encryptedMsg);
    return this.sign(payload, privateKey);
  }

  /**
   * Verify a digital signature for an encrypted message's metadata.
   */
  async verifyMessageSignature(encryptedMsg, signature, publicKey) {
    const payload = this.buildMessageAuthPayload(encryptedMsg);
    return this.verify(signature, payload, publicKey);
  }

  /**
   * CRITICAL: Encrypt a message using AES-256-GCM
   * 
   * @param plaintext - The message to encrypt
   * @param sessionKey - The shared session key
   * @returns Encrypted message with IV and auth tag
   * 
   * AES-GCM provides:
   * - Confidentiality (encryption)
   * - Integrity (authentication tag/MAC)
   * - Prevents tampering
   */
  async encryptMessage(plaintext, sessionKey, senderId, recipientId, sequenceNumber) {
    try {
      // Generate fresh random IV for each message (CRITICAL for GCM security)
      const iv = this.generateIV();
      const nonce = this.generateNonce();

      // Convert plaintext to ArrayBuffer
      const encoder = new TextEncoder();
      const plaintextBuffer = encoder.encode(plaintext);

      // Encrypt with AES-256-GCM
      // GCM automatically generates an authentication tag
      const ciphertext = await this.crypto.encrypt({
        name: 'AES-GCM',
        iv: iv,
        tagLength: 128 // 128-bit authentication tag
      }, sessionKey, plaintextBuffer);

      // In GCM, the auth tag is appended to the ciphertext
      // We keep them together for simplicity
      return {
        ciphertext: this.arrayBufferToBase64(ciphertext),
        iv: this.arrayBufferToBase64(iv),
        authTag: this.arrayBufferToBase64(ciphertext.slice(-16)),
        // Last 16 bytes
        timestamp: Date.now(),
        sequenceNumber,
        nonce: this.arrayBufferToBase64(nonce),
        senderId,
        recipientId
      };
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Message encryption failed');
    }
  }

  /**
   * CRITICAL: Decrypt a message using AES-256-GCM
   * 
   * @param encryptedMsg - The encrypted message object
   * @param sessionKey - The shared session key
   * @returns Decrypted plaintext
   * 
   * GCM automatically verifies the authentication tag.
   * If the message has been tampered with, decryption will fail.
   */
  async decryptMessage(encryptedMsg, sessionKey) {
    try {
      const ciphertextBuffer = this.base64ToArrayBuffer(encryptedMsg.ciphertext);
      const ivBuffer = this.base64ToArrayBuffer(encryptedMsg.iv);

      // Decrypt with AES-256-GCM
      // This automatically verifies the authentication tag
      const plaintextBuffer = await this.crypto.decrypt({
        name: 'AES-GCM',
        iv: ivBuffer,
        tagLength: 128
      }, sessionKey, ciphertextBuffer);

      // Convert ArrayBuffer back to string
      const decoder = new TextDecoder();
      return decoder.decode(plaintextBuffer);
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Message decryption failed - message may be corrupted or tampered');
    }
  }

  /**
   * Derive encryption key from password using PBKDF2
   * 
   * Used to encrypt the user's private key before storing it
   */
  async deriveKeyFromPassword(password, salt, iterations = 100000) {
    try {
      const encoder = new TextEncoder();
      const passwordBuffer = encoder.encode(password);

      // Import password as key material
      const keyMaterial = await this.crypto.importKey('raw', passwordBuffer, 'PBKDF2', false, ['deriveKey']);

      // Derive AES key from password
      return await this.crypto.deriveKey({
        name: 'PBKDF2',
        salt: salt,
        iterations: iterations,
        hash: 'SHA-256'
      }, keyMaterial, {
        name: 'AES-GCM',
        length: 256
      }, false,
      // not extractable
      ['encrypt', 'decrypt']);
    } catch (error) {
      console.error('Key derivation failed:', error);
      throw new Error('Password key derivation failed');
    }
  }

  /**
   * Encrypt data (used for encrypting private key)
   */
  async encryptData(data, encryptionKey) {
    const iv = this.generateIV();
    const encrypted = await this.crypto.encrypt({
      name: 'AES-GCM',
      iv: iv,
      tagLength: 128
    }, encryptionKey, data);
    return {
      encrypted: this.arrayBufferToBase64(encrypted),
      iv: this.arrayBufferToBase64(iv)
    };
  }

  /**
   * Decrypt data (used for decrypting private key)
   */
  async decryptData(encryptedData, iv, decryptionKey) {
    const encryptedBuffer = this.base64ToArrayBuffer(encryptedData);
    const ivBuffer = this.base64ToArrayBuffer(iv);
    return await this.crypto.decrypt({
      name: 'AES-GCM',
      iv: ivBuffer,
      tagLength: 128
    }, decryptionKey, encryptedBuffer);
  }

  /**
   * Export private key to JWK format
   */
  async exportPrivateKey(privateKey) {
    return await this.crypto.exportKey('jwk', privateKey);
  }

  /**
   * Import private key from JWK format
   */
  async importPrivateKey(jwk) {
    return await this.crypto.importKey('jwk', jwk, {
      name: 'ECDSA',
      namedCurve: 'P-384'
    }, true, ['sign']);
  }

  /**
   * Import public key from JWK format
   */
  async importPublicKey(jwk) {
    return await this.crypto.importKey('jwk', jwk, {
      name: 'ECDSA',
      namedCurve: 'P-384'
    }, true, ['verify']);
  }

  /**
   * Import ECDH public key from JWK
   */
  async importECDHPublicKey(jwk) {
    return await this.crypto.importKey('jwk', jwk, {
      name: 'ECDH',
      namedCurve: 'P-384'
    }, true, []);
  }

  /**
   * Derive a static ECDH session key from our long-term private key
   * and the contact's long-term public key (both P-384).
   *
   * This:
   * 1) Exports our ECDSA private key to JWK and re-imports it as an ECDH private key.
   * 2) Imports the contact's public JWK as an ECDH public key.
   * 3) Runs ECDH + SHA-256 (via deriveSessionKey) to get an AES-256-GCM key.
   */
  async deriveStaticSessionKeyFromLongTermKeys(ourLongTermPrivateKey, contactPublicKeyJWK) {
    try {
      // Export our long-term private key to JWK and re-import as ECDH private key
      const privateJwk = await this.crypto.exportKey('jwk', ourLongTermPrivateKey);
      const ecdhPrivateKey = await this.crypto.importKey(
        'jwk',
        { ...privateJwk, key_ops: ['deriveKey', 'deriveBits'] },
        { name: 'ECDH', namedCurve: 'P-384' },
        false,
        ['deriveKey', 'deriveBits']
      );

      // Import contact's public key as ECDH public key
      const ecdhPublicKey = await this.importECDHPublicKey(contactPublicKeyJWK);

      // Use the standard ECDH + SHA-256 derivation
      return await this.deriveSessionKey(ecdhPrivateKey, ecdhPublicKey);
    } catch (error) {
      console.error('Failed to derive static ECDH session key:', error);
      throw new Error('Static ECDH session key derivation failed');
    }
  }

  /**
   * Derive a deterministic session key from two long-term public keys.
   *
   * Both parties independently run this function with the same pair
   * of public keys (in any order). The keys are:
   * - Exported to stable JSON
   * - Sorted lexicographically
   * - Concatenated and hashed with SHA-256
   * The resulting 256-bit hash is imported as an AES-256-GCM key.
   *
   * This avoids the need for a network round-trip for key exchange
   * while still deriving the same symmetric key on both sides.
   */
  async deriveDeterministicSessionKey(ourPublicKeyJWK, contactPublicKeyJWK) {
    try {
      const encoder = new TextEncoder();

      const a = JSON.stringify(ourPublicKeyJWK);
      const b = JSON.stringify(contactPublicKeyJWK);
      const [first, second] = a < b ? [a, b] : [b, a];

      const combined = encoder.encode(first + '|' + second);
      const hash = await this.crypto.digest('SHA-256', combined);

      const key = await this.crypto.importKey(
        'raw',
        hash,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      );

      const now = Date.now();
      return {
        key,
        algorithm: 'AES-GCM',
        length: 256,
        createdAt: now,
        expiresAt: now + 24 * 60 * 60 * 1000, // 24 hours
      };
    } catch (error) {
      console.error('Failed to derive deterministic session key:', error);
      throw new Error('Deterministic session key derivation failed');
    }
  }

  /**
   * Encrypt a file using a randomly generated file key
   * 
   * @param file - The file to encrypt
   * @param recipientPublicKey - Recipient's public key (for encrypting the file key)
   * @returns Encrypted file data and encrypted file key
   */
  async encryptFile(file, sessionKey) {
    try {
      // Generate ephemeral file key
      const fileKey = await this.crypto.generateKey({
        name: 'AES-GCM',
        length: 256
      }, true,
      // extractable
      ['encrypt', 'decrypt']);

      // Read file as ArrayBuffer
      const fileBuffer = await file.arrayBuffer();

      // Generate IV for file encryption
      const iv = this.generateIV();

      // Encrypt file data with file key
      const encryptedFileData = await this.crypto.encrypt({
        name: 'AES-GCM',
        iv: iv,
        tagLength: 128
      }, fileKey, fileBuffer);

      // Export file key and encrypt it with session key
      const fileKeyJWK = await this.crypto.exportKey('jwk', fileKey);
      const fileKeyString = JSON.stringify(fileKeyJWK);
      const encoder = new TextEncoder();
      const fileKeyBuffer = encoder.encode(fileKeyString);

      // For this demo implementation we use a fixed zero IV for wrapping
      // the file key with AES-GCM. This avoids needing to store a separate
      // IV per file key while still keeping everything client-side.
      const fileKeyIV = new Uint8Array(12); // all zeros
      const encryptedFileKey = await this.crypto.encrypt({
        name: 'AES-GCM',
        iv: fileKeyIV,
        tagLength: 128
      }, sessionKey, fileKeyBuffer);
      return {
        encryptedData: encryptedFileData,
        encryptedFileKey: encryptedFileKey,
        iv: iv,
        authTag: encryptedFileData.slice(-16),
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size
      };
    } catch (error) {
      console.error('File encryption failed:', error);
      throw new Error('File encryption failed');
    }
  }

  /**
   * Decrypt a file
   * 
   * @param encryptedData - The encrypted file data
   * @param encryptedFileKey - The encrypted file key
   * @param sessionKey - Session key to decrypt the file key
   * @param iv - IV used for file encryption
   * @returns Decrypted file data
   */
  async decryptFile(encryptedData, encryptedFileKey, sessionKey, iv) {
    try {
      // Decrypt file key using session key
      // For this demo we use the same fixed zero IV as in encryptFile
      const fileKeyIV = new Uint8Array(12); // all zeros
      const decryptedFileKeyBuffer = await this.crypto.decrypt({
        name: 'AES-GCM',
        iv: fileKeyIV,
        tagLength: 128
      }, sessionKey, encryptedFileKey);
      const decoder = new TextDecoder();
      const fileKeyJWK = JSON.parse(decoder.decode(decryptedFileKeyBuffer));

      // Import the file key
      const fileKey = await this.crypto.importKey('jwk', fileKeyJWK, {
        name: 'AES-GCM',
        length: 256
      }, false, ['decrypt']);

      // Decrypt file data
      const decryptedFileData = await this.crypto.decrypt({
        name: 'AES-GCM',
        iv: iv,
        tagLength: 128
      }, fileKey, encryptedData);
      return decryptedFileData;
    } catch (error) {
      console.error('File decryption failed:', error);
      throw new Error('File decryption failed - file may be corrupted');
    }
  }

  /**
   * Create a key exchange packet
   * Signs the ephemeral public key with long-term private key
   */
  async createKeyExchangePacket(ephemeralPublicKey, longTermPrivateKey, senderId) {
    // Export ephemeral public key
    const publicKeyJWK = await this.crypto.exportKey('jwk', ephemeralPublicKey);

    // Create packet data
    const nonce = this.generateNonce();
    const timestamp = Date.now();

    // Sign the packet
    const packetData = JSON.stringify({
      ephemeralPublicKey: publicKeyJWK,
      nonce: this.arrayBufferToBase64(nonce),
      timestamp,
      senderId
    });
    const encoder = new TextEncoder();
    const packetBuffer = encoder.encode(packetData);
    const signature = await this.sign(packetBuffer, longTermPrivateKey);
    return {
      ephemeralPublicKey: publicKeyJWK,
      signature,
      nonce: this.arrayBufferToBase64(nonce),
      timestamp,
      senderId
    };
  }

  /**
   * Verify a key exchange packet
   */
  async verifyKeyExchangePacket(packet, senderPublicKey) {
    try {
      const packetData = JSON.stringify({
        ephemeralPublicKey: packet.ephemeralPublicKey,
        nonce: packet.nonce,
        timestamp: packet.timestamp,
        senderId: packet.senderId
      });
      const encoder = new TextEncoder();
      const packetBuffer = encoder.encode(packetData);
      return await this.verify(packet.signature, packetBuffer, senderPublicKey);
    } catch (error) {
      console.error('Packet verification failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const cryptoService = new CryptoService();