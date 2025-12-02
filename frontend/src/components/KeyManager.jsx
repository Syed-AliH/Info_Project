/**
 * KeyManager Component
 * 
 * CRITICAL SECURITY COMPONENT
 * Handles:
 * - User key pair generation upon registration
 * - Secure storage of private key (encrypted with password)
 * - Key retrieval upon login
 * - Key lifecycle management
 */

import { useState } from 'react';
import { cryptoService } from '../services/CryptoService';
import { secureStorage } from '../services/SecureStorage';
import { updatePublicKey, uploadEncryptedPrivateKey, fetchEncryptedPrivateKey } from '../services/ApiClient';
import { Shield, Key, Lock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function KeyManager({
  userId,
  password,
  onKeyGenerated,
  onKeyLoaded,
  mode
}) {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [progress, setProgress] = useState([]);

  /**
   * Generate and store user's key pair
   * Called during registration
   */
  const generateAndStoreKeys = async () => {
    try {
      setStatus('processing');
      setProgress([]);

      // Step 1: Generate key pair
      addProgress('Generating ECC P-384 key pair...');
      const keyPair = await cryptoService.generateUserKeyPair();
      addProgress('✅ Key pair generated successfully');

      // Step 2: Store private key (encrypted)
      addProgress('Encrypting private key with password-derived key...');
      let storedPrivateKeyRecord;
      try {
        storedPrivateKeyRecord = await secureStorage.storePrivateKey(userId, keyPair.privateKey, password);
        addProgress('✅ Private key encrypted and stored in IndexedDB');
      } catch (storageError) {
        console.error('❌ Private key storage error:', storageError);
        throw new Error(`Failed to store private key: ${storageError.message}`);
      }

      // Step 3: Store public key (not encrypted)
      addProgress('Storing public key...');
      try {
        await secureStorage.storePublicKey(userId, keyPair.publicKeyJWK);
        addProgress('✅ Public key stored');
      } catch (storageError) {
        console.error('❌ Public key storage error:', storageError);
        throw new Error(`Failed to store public key: ${storageError.message}`);
      }
      
      // Step 4: Sync public key with backend
      addProgress('Syncing public key with server...');
      try {
        await updatePublicKey(JSON.stringify(keyPair.publicKeyJWK));
        addProgress('✅ Public key synced with backend');
      } catch (syncError) {
        console.error('❌ Failed to sync public key with backend:', syncError);
        throw new Error(`Failed to sync public key with server: ${syncError.message}`);
      }

      // Step 5: Upload encrypted private key backup to backend (still encrypted with password-derived key)
      addProgress('Uploading encrypted private key backup to server...');
      try {
        await uploadEncryptedPrivateKey({
          encryptedPrivateKey: storedPrivateKeyRecord.encryptedKey,
          privateKeyIV: storedPrivateKeyRecord.iv,
          privateKeySalt: storedPrivateKeyRecord.salt,
        });
        addProgress('✅ Private key backup stored on server');
      } catch (backupError) {
        console.error('❌ Failed to upload encrypted private key backup:', backupError);
        throw new Error(`Failed to upload encrypted private key backup: ${backupError.message}`);
      }
      
      // Step 6: Verify both keys are stored locally
      addProgress('Verifying key storage...');
      const verifyPrivate = await secureStorage.retrievePrivateKey(userId, password);
      const verifyPublic = await secureStorage.retrievePublicKey(userId);
      if (!verifyPrivate || !verifyPublic) {
        throw new Error('Key storage verification failed - keys not found after storage');
      }
      addProgress('✅ Key storage verified');
      setStatus('success');
      setMessage('Key pair successfully generated and secured!');
      onKeyGenerated(keyPair);
    } catch (error) {
      console.error('Key generation failed:', error);
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Key generation failed');
    }
  };

  /**
   * Load existing key pair
   * Called during login
   */
  const loadKeys = async () => {
    try {
      setStatus('processing');
      setProgress([]);

      // Step 1: Retrieve and decrypt private key
      addProgress('Retrieving encrypted private key from IndexedDB...');
      let privateKey;
      try {
        privateKey = await secureStorage.retrievePrivateKey(userId, password);
        addProgress('✅ Private key decrypted successfully');
      } catch (err) {
        if (err.message.includes('Private key not found')) {
          addProgress('Private key not found locally. Fetching secure backup from server...');
          try {
            const backup = await fetchEncryptedPrivateKey();
            await secureStorage.restorePrivateKeyFromBackup(userId, backup);
            addProgress('✅ Encrypted backup restored locally');
            privateKey = await secureStorage.retrievePrivateKey(userId, password);
            addProgress('✅ Private key decrypted successfully (from backup)');
          } catch (backupError) {
            console.error('❌ Failed to restore private key backup:', backupError);
            throw new Error('No private key found locally or on server. Please register again on this device.');
          }
        } else {
          throw err;
        }
      }

      // Step 2: Retrieve public key
      addProgress('Loading public key...');
      const publicKeyJWK = await secureStorage.retrievePublicKey(userId);
      if (!publicKeyJWK) {
        throw new Error('Public key not found');
      }
      addProgress('✅ Public key loaded');
      setStatus('success');
      setMessage('Keys loaded successfully!');
      onKeyLoaded(privateKey, publicKeyJWK);
    } catch (error) {
      console.error('Key loading failed:', error);
      setStatus('error');
      
      // Provide more helpful error message
      if (error.message.includes('Private key not found')) {
        setMessage('Keys not found. This may happen if:\n• You\'re logging in from a new device/browser\n• IndexedDB was cleared\n• You need to register again\n\nPlease register again to generate new keys.');
      } else if (error.message.includes('incorrect password')) {
        setMessage('Failed to decrypt keys - incorrect password. Please try again.');
      } else {
        setMessage(`Failed to load keys: ${error.message}`);
      }
    }
  };
  const addProgress = msg => {
    setProgress(prev => [...prev, msg]);
  };

  // Auto-execute based on mode
  if (status === 'idle') {
    if (mode === 'generate') {
      generateAndStoreKeys();
    } else {
      loadKeys();
    }
  }
  return /*#__PURE__*/_jsx("div", {
    className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50",
    children: /*#__PURE__*/_jsxs("div", {
      className: "bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "flex items-center gap-3 mb-6",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "p-3 bg-blue-100 rounded-lg",
          children: [status === 'processing' && /*#__PURE__*/_jsx(Key, {
            className: "text-blue-600 animate-pulse",
            size: 24
          }), status === 'success' && /*#__PURE__*/_jsx(CheckCircle2, {
            className: "text-green-600",
            size: 24
          }), status === 'error' && /*#__PURE__*/_jsx(AlertTriangle, {
            className: "text-red-600",
            size: 24
          }), status === 'idle' && /*#__PURE__*/_jsx(Shield, {
            className: "text-gray-600",
            size: 24
          })]
        }), /*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("h2", {
            className: "text-gray-900",
            children: mode === 'generate' ? 'Generating Security Keys' : 'Loading Security Keys'
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-gray-600",
            children: mode === 'generate' ? 'Creating your encryption keys...' : 'Decrypting your keys...'
          })]
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "bg-gray-50 rounded-lg p-4 mb-4 max-h-60 overflow-y-auto",
        children: [progress.length === 0 && /*#__PURE__*/_jsx("p", {
          className: "text-sm text-gray-500",
          children: "Initializing..."
        }), progress.map((msg, idx) => /*#__PURE__*/_jsx("div", {
          className: "text-sm text-gray-700 mb-1 font-mono",
          children: msg
        }, idx))]
      }), message && /*#__PURE__*/_jsx("div", {
        className: `p-4 rounded-lg mb-4 ${status === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : status === 'error' ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-blue-50 text-blue-800 border border-blue-200'}`,
        children: /*#__PURE__*/_jsx("p", {
          className: "text-sm",
          children: message
        })
      }), /*#__PURE__*/_jsx("div", {
        className: "bg-yellow-50 border border-yellow-200 rounded-lg p-4",
        children: /*#__PURE__*/_jsxs("div", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(Lock, {
            className: "text-yellow-600 flex-shrink-0",
            size: 20
          }), /*#__PURE__*/_jsxs("div", {
            className: "text-sm text-yellow-800",
            children: [/*#__PURE__*/_jsx("p", {
              className: "mb-1",
              children: /*#__PURE__*/_jsx("strong", {
                children: "Security Notice:"
              })
            }), /*#__PURE__*/_jsxs("ul", {
              className: "list-disc list-inside space-y-1 text-xs",
              children: [/*#__PURE__*/_jsx("li", {
                children: "Your private key is encrypted with your password"
              }), /*#__PURE__*/_jsx("li", {
                children: "Keys are stored locally in IndexedDB"
              }), /*#__PURE__*/_jsx("li", {
                children: "Never share your private key or password"
              }), /*#__PURE__*/_jsx("li", {
                children: "Using ECC P-384 with AES-256-GCM encryption"
              })]
            })]
          })]
        })
      })]
    })
  });
}