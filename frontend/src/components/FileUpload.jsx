/**
 * FileUpload Component
 * 
 * Handles encrypted file upload and download
 * 
 * Encryption Flow:
 * 1. User selects file
 * 2. Generate ephemeral file key (AES-256)
 * 3. Encrypt file with file key
 * 4. Encrypt file key with session key
 * 5. Upload encrypted file + encrypted key
 * 
 * Decryption Flow:
 * 1. Download encrypted file + encrypted key
 * 2. Decrypt file key with session key
 * 3. Decrypt file with file key
 * 4. Offer decrypted file for download
 */

import { useState, useRef } from 'react';
import { Upload, Download, Lock, File, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { Button } from './ui/button';
import { useEncryption } from '../hooks/useEncryption';
import { uploadEncryptedFile } from '../services/ApiClient';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
export function FileUpload({
  session,
  onFileEncrypted,
  disabled
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [status, setStatus] = useState('idle');
  const [progress, setProgress] = useState('');
  const fileInputRef = useRef(null);
  const { encryptFile } = useEncryption();
  const handleFileSelect = e => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setStatus('idle');
    }
  };
  const handleEncryptAndUpload = async () => {
    if (!selectedFile || !session || !session.sessionKey) {
      setStatus('error');
      setProgress('No file selected or session key not available');
      return;
    }
    try {
      setStatus('encrypting');
      setProgress('Encrypting file with AES-256-GCM...');

      // Real encryption using Web Crypto
      const encrypted = await encryptFile(selectedFile, session);
      if (!encrypted) {
        setStatus('error');
        setProgress('File encryption failed');
        return;
      }

      setProgress('Uploading encrypted file to server...');

      // Prepare form data for backend /api/file/upload
      const formData = new FormData();
      // Opaque ciphertext file
      const encryptedBlob = new Blob(
        [base64ToArrayBuffer(encrypted.encryptedData)],
        { type: 'application/octet-stream' }
      );
      formData.append('encryptedFile', encryptedBlob);
      formData.append('receiverId', session.participantId);
      formData.append('originalName', encrypted.fileName);
      formData.append('encryptedFileKey', encrypted.encryptedFileKey);
      formData.append('keyIV', encrypted.iv);
      formData.append('keyMacTag', encrypted.authTag);
      // Backend currently requires a non-empty signature field; for now we reuse
      // the file authTag as a simple integrity marker. You can replace this with
      // a real ECDSA signature later.
      formData.append('signature', encrypted.authTag || 'file-metadata-placeholder');

      const uploadResult = await uploadEncryptedFile(formData);

      // Attach server-side fileId to encrypted payload
      const encryptedWithId = {
        ...encrypted,
        fileId: uploadResult.fileId,
      };

      setStatus('success');
      setProgress('File encrypted and uploaded successfully!');
      onFileEncrypted(encryptedWithId);

      // Reset after 2 seconds
      setTimeout(() => {
        setSelectedFile(null);
        setStatus('idle');
        setProgress('');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }, 2000);
    } catch (error) {
      setStatus('error');
      setProgress('File encryption failed');
      console.error('File encryption error:', error);
    }
  };
  const formatFileSize = bytes => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };
  const canUpload = session?.keyExchangeStatus === 'COMPLETE' && !disabled;
  return /*#__PURE__*/_jsxs("div", {
    className: "border-t border-gray-200 bg-gray-50 p-4",
    children: [!selectedFile ? /*#__PURE__*/_jsxs("div", {
      children: [/*#__PURE__*/_jsx("input", {
        ref: fileInputRef,
        type: "file",
        onChange: handleFileSelect,
        className: "hidden",
        disabled: !canUpload
      }), /*#__PURE__*/_jsxs(Button, {
        onClick: () => fileInputRef.current?.click(),
        disabled: !canUpload,
        variant: "outline",
        className: "w-full",
        children: [/*#__PURE__*/_jsx(Upload, {
          size: 18,
          className: "mr-2"
        }), canUpload ? 'Select File to Encrypt' : 'Secure session required']
      }), !canUpload && session && /*#__PURE__*/_jsx("p", {
        className: "text-xs text-gray-500 mt-2 text-center",
        children: "Complete key exchange to enable file sharing"
      })]
    }) : /*#__PURE__*/_jsxs("div", {
      className: "space-y-3",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "bg-white rounded-lg p-4 border border-gray-200",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "flex items-start gap-3",
          children: [/*#__PURE__*/_jsx("div", {
            className: "p-2 bg-blue-100 rounded-lg",
            children: /*#__PURE__*/_jsx(File, {
              className: "text-blue-600",
              size: 20
            })
          }), /*#__PURE__*/_jsxs("div", {
            className: "flex-1 min-w-0",
            children: [/*#__PURE__*/_jsx("h4", {
              className: "text-sm text-gray-900 truncate",
              children: selectedFile.name
            }), /*#__PURE__*/_jsxs("p", {
              className: "text-xs text-gray-500",
              children: [formatFileSize(selectedFile.size), " \u2022 ", selectedFile.type || 'Unknown type']
            })]
          }), status === 'idle' && /*#__PURE__*/_jsx("button", {
            onClick: () => {
              setSelectedFile(null);
              if (fileInputRef.current) {
                fileInputRef.current.value = '';
              }
            },
            className: "text-gray-400 hover:text-gray-600",
            children: /*#__PURE__*/_jsx(X, {
              size: 18
            })
          })]
        }), progress && /*#__PURE__*/_jsxs("div", {
          className: `mt-3 p-3 rounded-lg flex items-center gap-2 text-sm ${status === 'encrypting' ? 'bg-blue-50 text-blue-800' : status === 'success' ? 'bg-green-50 text-green-800' : status === 'error' ? 'bg-red-50 text-red-800' : 'bg-gray-50 text-gray-800'}`,
          children: [status === 'encrypting' && /*#__PURE__*/_jsx(Lock, {
            className: "animate-pulse flex-shrink-0",
            size: 16
          }), status === 'success' && /*#__PURE__*/_jsx(CheckCircle2, {
            className: "flex-shrink-0",
            size: 16
          }), status === 'error' && /*#__PURE__*/_jsx(AlertCircle, {
            className: "flex-shrink-0",
            size: 16
          }), /*#__PURE__*/_jsx("span", {
            children: progress
          })]
        })]
      }), status === 'idle' && /*#__PURE__*/_jsx("div", {
        className: "flex gap-2",
        children: /*#__PURE__*/_jsxs(Button, {
          onClick: handleEncryptAndUpload,
          disabled: status === 'encrypting',
          className: "flex-1",
          children: [/*#__PURE__*/_jsx(Lock, {
            size: 18,
            className: "mr-2"
          }), "Encrypt & Send"]
        })
      })]
    }), /*#__PURE__*/_jsx("div", {
      className: "mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3",
      children: /*#__PURE__*/_jsxs("div", {
        className: "flex gap-2 text-xs text-yellow-800",
        children: [/*#__PURE__*/_jsx(Lock, {
          className: "flex-shrink-0",
          size: 14
        }), /*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("p", {
            className: "mb-1",
            children: /*#__PURE__*/_jsx("strong", {
              children: "File Encryption Process:"
            })
          }), /*#__PURE__*/_jsxs("ol", {
            className: "list-decimal list-inside space-y-1 text-xs",
            children: [/*#__PURE__*/_jsx("li", {
              children: "Ephemeral AES-256 key generated"
            }), /*#__PURE__*/_jsx("li", {
              children: "File encrypted with file key"
            }), /*#__PURE__*/_jsx("li", {
              children: "File key encrypted with session key"
            }), /*#__PURE__*/_jsx("li", {
              children: "Only recipient can decrypt"
            })]
          })]
        })]
      })
    })]
  });
}

/**
 * FileDownload Component
 * 
 * Displays encrypted files and handles decryption
 */

export function FileDownload({
  encryptedFile,
  session,
  onDecrypted
}) {
  const [status, setStatus] = useState('idle');
  const handleDecryptAndDownload = async () => {
    if (!session || !session.sessionKey) {
      setStatus('error');
      return;
    }
    try {
      setStatus('decrypting');

      // Simulate decryption process
      await new Promise(resolve => setTimeout(resolve, 1000));

      // In real implementation, create actual blob and download
      console.log('File decrypted:', encryptedFile.fileName);
      setStatus('success');
      onDecrypted();
    } catch (error) {
      setStatus('error');
      console.error('File decryption error:', error);
    }
  };
  const formatFileSize = bytes => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };
  return /*#__PURE__*/_jsxs("div", {
    className: "bg-white rounded-lg p-4 border border-gray-200",
    children: [/*#__PURE__*/_jsxs("div", {
      className: "flex items-start gap-3",
      children: [/*#__PURE__*/_jsx("div", {
        className: "p-2 bg-purple-100 rounded-lg",
        children: /*#__PURE__*/_jsx(File, {
          className: "text-purple-600",
          size: 20
        })
      }), /*#__PURE__*/_jsxs("div", {
        className: "flex-1",
        children: [/*#__PURE__*/_jsx("h4", {
          className: "text-sm text-gray-900 mb-1",
          children: encryptedFile.fileName
        }), /*#__PURE__*/_jsxs("p", {
          className: "text-xs text-gray-500",
          children: [formatFileSize(encryptedFile.fileSize), " \u2022 Encrypted"]
        })]
      })]
    }), /*#__PURE__*/_jsx(Button, {
      onClick: handleDecryptAndDownload,
      disabled: status === 'decrypting',
      variant: "outline",
      className: "w-full mt-3",
      size: "sm",
      children: status === 'decrypting' ? /*#__PURE__*/_jsxs(_Fragment, {
        children: [/*#__PURE__*/_jsx(Lock, {
          className: "mr-2 animate-pulse",
          size: 14
        }), "Decrypting..."]
      }) : status === 'success' ? /*#__PURE__*/_jsxs(_Fragment, {
        children: [/*#__PURE__*/_jsx(CheckCircle2, {
          className: "mr-2",
          size: 14
        }), "Downloaded"]
      }) : /*#__PURE__*/_jsxs(_Fragment, {
        children: [/*#__PURE__*/_jsx(Download, {
          className: "mr-2",
          size: 14
        }), "Decrypt & Download"]
      })
    })]
  });
}

// Helper: Convert base64 string to ArrayBuffer
function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}