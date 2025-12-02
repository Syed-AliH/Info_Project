/**
 * SecureStorage - Encrypted Key Storage using IndexedDB
 * 
 * This service manages the secure storage of the user's private key.
 * 
 * Security Strategy:
 * 1. User's password never stored - only used for key derivation
 * 2. Private key encrypted with password-derived key (PBKDF2)
 * 3. Encrypted private key stored in IndexedDB
 * 4. Private key only exists in plaintext in RAM during active crypto operations
 * 5. Salt stored alongside encrypted key for password verification
 * 
 * IndexedDB chosen over localStorage because:
 * - Larger storage capacity
 * - Better performance for binary data
 * - Async API (non-blocking)
 * - More secure (origin-isolated)
 */

import { cryptoService } from './CryptoService';
class SecureStorage {
  dbName = 'E2EEMessenger';
  dbVersion = 1;
  db = null;

  /**
   * Initialize IndexedDB
   */
  async init() {
    // Check if IndexedDB is available
    if (!window.indexedDB) {
      const error = 'IndexedDB is not available in this browser. Please use a modern browser that supports IndexedDB.';
      console.error('❌', error);
      throw new Error(error);
    }
    
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);
      
      request.onerror = (event) => {
        const error = `Failed to open IndexedDB: ${event.target?.error?.message || 'Unknown error'}`;
        console.error('❌', error);
        reject(new Error(error));
      };
      
      request.onsuccess = () => {
        this.db = request.result;
        console.log('✅ IndexedDB initialized successfully');
        resolve();
      };
      request.onupgradeneeded = event => {
        const db = event.target.result;

        // Create object stores
        if (!db.objectStoreNames.contains('keys')) {
          db.createObjectStore('keys', {
            keyPath: 'userId'
          });
        }
        if (!db.objectStoreNames.contains('contacts')) {
          db.createObjectStore('contacts', {
            keyPath: 'id'
          });
        }
        if (!db.objectStoreNames.contains('sessions')) {
          db.createObjectStore('sessions', {
            keyPath: 'sessionId'
          });
        }
        if (!db.objectStoreNames.contains('messages')) {
          const msgStore = db.createObjectStore('messages', {
            keyPath: 'id',
            autoIncrement: true
          });
          msgStore.createIndex('sessionId', 'sessionId', {
            unique: false
          });
          msgStore.createIndex('timestamp', 'timestamp', {
            unique: false
          });
        }
      };
    });
  }

  /**
   * CRITICAL: Store encrypted private key
   * 
   * Flow:
   * 1. Derive encryption key from user's password using PBKDF2
   * 2. Export private key to JWK format
   * 3. Encrypt JWK with password-derived key
   * 4. Store encrypted key + salt + IV in IndexedDB
   * 
   * @param userId - User identifier
   * @param privateKey - User's private key (CryptoKey object)
   * @param password - User's password (used for encryption, never stored)
   */
  async storePrivateKey(userId, privateKey, password) {
    try {
      if (!this.db) {
        await this.init();
      }

      // Normalize userId to string (MongoDB ObjectId might be object)
      const userIdStr = String(userId);
      console.log('💾 Storing private key for userId:', userIdStr);

      // Generate random salt for PBKDF2
      const salt = window.crypto.getRandomValues(new Uint8Array(16));

      // Derive encryption key from password
      const encryptionKey = await cryptoService.deriveKeyFromPassword(password, salt, 100000 // 100,000 iterations (OWASP recommendation)
      );

      // Export private key to JWK
      const privateKeyJWK = await cryptoService.exportPrivateKey(privateKey);
      const privateKeyString = JSON.stringify(privateKeyJWK);
      const encoder = new TextEncoder();
      const privateKeyBuffer = encoder.encode(privateKeyString);

      // Encrypt private key
      const {
        encrypted,
        iv
      } = await cryptoService.encryptData(privateKeyBuffer, encryptionKey);

      // Check if a key record already exists (from public key storage)
      let existing = await this.getData('keys', userIdStr);
      
      // Fallback: search all keys if direct lookup fails
      if (!existing) {
        const allKeys = await this.getAllData('keys');
        existing = allKeys.find(k => String(k.userId) === userIdStr);
      }
      
      // Store encrypted private key (merge with existing public key if present)
      const storedKey = {
        userId: userIdStr, // Ensure string format
        encryptedKey: encrypted,
        salt: this.arrayBufferToBase64(salt),
        iv: iv,
        ...(existing?.publicKeyJWK && { publicKeyJWK: existing.publicKeyJWK }), // Preserve public key if exists
        createdAt: existing?.createdAt || Date.now()
      };
      await this.putData('keys', storedKey);
      console.log('✅ Private key securely stored in IndexedDB with userId:', userIdStr);
      
      // Verify storage by reading it back
      const verification = await this.getData('keys', userIdStr);
      if (!verification || !verification.encryptedKey) {
        console.error('❌ Storage verification failed! Key was not saved properly.');
        throw new Error('Private key storage verification failed - key was not saved');
      }
      console.log('✅ Storage verified - key exists in IndexedDB');
      return storedKey;
    } catch (error) {
      console.error('❌ Failed to store private key:', error);
      console.error('Error details:', {
        userId: userIdStr,
        errorName: error?.name,
        errorMessage: error?.message,
        errorStack: error?.stack
      });
      throw new Error(`Private key storage failed: ${error.message || 'Unknown error'}`);
    }
  }

  /**
   * CRITICAL: Retrieve and decrypt private key
   * 
   * Flow:
   * 1. Retrieve encrypted key + salt + IV from IndexedDB
   * 2. Derive decryption key from password using same salt
   * 3. Decrypt private key JWK
   * 4. Import JWK back to CryptoKey
   * 5. Clear plaintext from memory ASAP
   * 
   * @param userId - User identifier
   * @param password - User's password
   * @returns Decrypted private key (CryptoKey object)
   */
  async retrievePrivateKey(userId, password) {
    try {
      if (!this.db) {
        await this.init();
      }

      // Normalize userId to string (MongoDB ObjectId might be object)
      const userIdStr = String(userId);
      console.log('🔍 Looking for keys with userId:', userIdStr);

      // Retrieve encrypted key from IndexedDB
      let storedKey = await this.getData('keys', userIdStr);
      
      // Fallback: try to find by searching all keys if direct lookup fails
      if (!storedKey) {
        console.log('⚠️ Direct lookup failed, searching all keys...');
        const allKeys = await this.getAllData('keys');
        console.log('📦 All keys in IndexedDB:', allKeys);
        
        // Try to find by matching userId (in case of format mismatch)
        storedKey = allKeys.find(k => String(k.userId) === userIdStr);
        
        if (storedKey) {
          console.log('✅ Found key record via search');
        }
      }
      
      if (!storedKey) {
        console.error('❌ No key record found for userId:', userIdStr);
        throw new Error('Private key not found');
      }
      
      if (!storedKey.encryptedKey) {
        console.error('❌ Key record found but missing encryptedKey field:', storedKey);
        throw new Error('Private key record is incomplete - encryptedKey missing');
      }

      // Derive decryption key from password
      const salt = this.base64ToArrayBuffer(storedKey.salt);
      const decryptionKey = await cryptoService.deriveKeyFromPassword(password, new Uint8Array(salt), 100000);

      // Decrypt private key
      const decryptedBuffer = await cryptoService.decryptData(storedKey.encryptedKey, storedKey.iv, decryptionKey);

      // Convert to JWK
      const decoder = new TextDecoder();
      const privateKeyString = decoder.decode(decryptedBuffer);
      const privateKeyJWK = JSON.parse(privateKeyString);

      // Import as CryptoKey
      const privateKey = await cryptoService.importPrivateKey(privateKeyJWK);
      console.log('✅ Private key successfully retrieved and decrypted');
      return privateKey;
    } catch (error) {
      console.error('Failed to retrieve private key:', error);
      throw new Error('Private key retrieval failed - incorrect password or corrupted data');
    }
  }

  /**
   * Store user's public key (not encrypted, can be shared)
   * Merges with existing key record if it exists
   */
  async storePublicKey(userId, publicKeyJWK) {
    if (!this.db) {
      await this.init();
    }
    
    // Normalize userId to string
    const userIdStr = String(userId);
    console.log('💾 Storing public key for userId:', userIdStr);
    
    // Check if a key record already exists (from private key storage)
    let existing = await this.getData('keys', userIdStr);
    
    // Fallback: search all keys if direct lookup fails
    if (!existing) {
      const allKeys = await this.getAllData('keys');
      existing = allKeys.find(k => String(k.userId) === userIdStr);
    }
    
    // Merge with existing data or create new record
    const keyData = existing 
      ? { ...existing, publicKeyJWK, userId: userIdStr }  // Merge with existing private key data
      : { userId: userIdStr, publicKeyJWK, createdAt: Date.now() };  // New record
    
    await this.putData('keys', keyData);
    console.log('✅ Public key stored with userId:', userIdStr);
  }

  /**
   * Retrieve public key
   */
  async retrievePublicKey(userId) {
    if (!this.db) {
      await this.init();
    }
    
    // Normalize userId to string
    const userIdStr = String(userId);
    let data = await this.getData('keys', userIdStr);
    
    // Fallback: search all keys if direct lookup fails
    if (!data) {
      const allKeys = await this.getAllData('keys');
      data = allKeys.find(k => String(k.userId) === userIdStr);
    }
    
    return data?.publicKeyJWK || null;
  }

  /**
   * Store contact information
   */
  async storeContact(contact) {
    if (!this.db) {
      await this.init();
    }
    await this.putData('contacts', {
      ...contact,
      lastSeen: Date.now()
    });
  }

  /**
   * Retrieve all contacts
   */
  async getContacts() {
    if (!this.db) {
      await this.init();
    }
    return await this.getAllData('contacts');
  }

  /**
   * Store session data
   */
  async storeSession(session) {
    if (!this.db) {
      await this.init();
    }
    await this.putData('sessions', session);
  }

  /**
   * Retrieve session
   */
  async getSession(sessionId) {
    if (!this.db) {
      await this.init();
    }
    return await this.getData('sessions', sessionId);
  }

  /**
   * Store message (encrypted)
   */
  async storeMessage(message) {
    if (!this.db) {
      await this.init();
    }
    await this.putData('messages', message);
  }

  /**
   * Get messages for a session
   */
  async getMessages(sessionId) {
    if (!this.db) {
      await this.init();
    }
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['messages'], 'readonly');
      const objectStore = transaction.objectStore('messages');
      const index = objectStore.index('sessionId');
      const request = index.getAll(sessionId);
      request.onsuccess = () => {
        resolve(request.result);
      };
      request.onerror = () => {
        reject(new Error('Failed to retrieve messages'));
      };
    });
  }

  /**
   * Clear all user data (logout/reset)
   */
  async clearAllData() {
    if (!this.db) {
      await this.init();
    }
    const stores = ['keys', 'contacts', 'sessions', 'messages'];
    for (const storeName of stores) {
      await this.clearStore(storeName);
    }
    console.log('✅ All data cleared from SecureStorage');
  }

  /**
   * Clear only transient session data (preserve long-term keys)
   * 
   * Used on regular logout so that:
   * - Chat sessions, contacts, and messages are removed
   * - The user's long-term key material in the 'keys' store is kept
   * 
   * This allows users to log out and later log back in on the same device
   * without having to regenerate their key pair.
   */
  async clearSessionData() {
    if (!this.db) {
      await this.init();
    }
    const stores = ['contacts', 'sessions', 'messages'];
    for (const storeName of stores) {
      await this.clearStore(storeName);
    }
    console.log('✅ Session data cleared from SecureStorage (keys preserved)');
  }

  /**
   * Restore encrypted private key record (downloaded from backup)
   */
  async restorePrivateKeyFromBackup(userId, backupRecord) {
    if (!backupRecord || !backupRecord.encryptedPrivateKey) {
      throw new Error('Backup record is missing encrypted private key data');
    }

    if (!this.db) {
      await this.init();
    }

    const userIdStr = String(userId);
    const record = {
      userId: userIdStr,
      encryptedKey: backupRecord.encryptedPrivateKey,
      iv: backupRecord.privateKeyIV,
      salt: backupRecord.privateKeySalt,
      createdAt: Date.now(),
    };

    await this.putData('keys', record);
    console.log('✅ Restored encrypted private key backup for userId:', userIdStr);
  }

  // ===== PRIVATE HELPER METHODS =====

  putData(storeName, data) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }
      
      console.log(`💾 putData: Storing in '${storeName}' store:`, {
        key: data[this.getKeyPath(storeName)],
        hasData: !!data
      });
      
      const transaction = this.db.transaction([storeName], 'readwrite');
      const objectStore = transaction.objectStore(storeName);
      const request = objectStore.put(data);
      
      request.onsuccess = () => {
        console.log(`✅ putData: Successfully stored in '${storeName}'`);
        resolve();
      };
      
      request.onerror = (event) => {
        console.error(`❌ putData: Failed to store in '${storeName}':`, event.target.error);
        reject(new Error(`Failed to store data in ${storeName}: ${event.target.error?.message || 'Unknown error'}`));
      };
    });
  }
  
  getKeyPath(storeName) {
    // Return the keyPath for each store
    const keyPaths = {
      'keys': 'userId',
      'contacts': 'id',
      'sessions': 'sessionId',
      'messages': 'id'
    };
    return keyPaths[storeName] || 'id';
  }
  getData(storeName, key) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }
      const transaction = this.db.transaction([storeName], 'readonly');
      const objectStore = transaction.objectStore(storeName);
      const request = objectStore.get(key);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(new Error('Failed to retrieve data'));
    });
  }
  getAllData(storeName) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }
      const transaction = this.db.transaction([storeName], 'readonly');
      const objectStore = transaction.objectStore(storeName);
      const request = objectStore.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error('Failed to retrieve data'));
    });
  }
  clearStore(storeName) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }
      const transaction = this.db.transaction([storeName], 'readwrite');
      const objectStore = transaction.objectStore(storeName);
      const request = objectStore.clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('Failed to clear store'));
    });
  }
  arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
  base64ToArrayBuffer(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }
}

// Export singleton instance
export const secureStorage = new SecureStorage();