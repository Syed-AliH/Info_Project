/**
 * ApiClient - Centralized HTTP client for backend communication
 *
 * All requests:
 * - Use axios
 * - Are sent over HTTPS (backend enforces this in `server.js`)
 * - Automatically attach the JWT access token when available
 */

import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  // Fallback to local HTTP backend for development
  'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
});

// Attach JWT token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Error interceptor to log and format errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      console.error('API Error:', error.response.status, error.response.data);
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error:', error.request);
    } else {
      // Something else happened
      console.error('Error:', error.message);
    }
    return Promise.reject(error);
  }
);

// ==== Auth ====

export async function registerUser({ username, password, publicKey }) {
  const res = await api.post('/auth/register', {
    username,
    password,
    publicKey,
  });
  return res.data;
}

export async function loginUser({ username, password }) {
  const res = await api.post('/auth/login', {
    username,
    password,
  });
  return res.data;
}

export async function verifyTwoFactorCode({ username, code }) {
  const res = await api.post('/auth/verify-2fa', {
    username,
    code,
  });
  return res.data;
}

export async function getUserPublicKey(userId) {
  const res = await api.get(`/auth/public-key/${userId}`);
  return res.data; // {_id, username, publicKey}
}

export async function updatePublicKey(publicKey) {
  // Update user's public key after key generation
  const res = await api.put('/auth/public-key', { publicKey });
  return res.data;
}

export async function fetchContacts() {
  const res = await api.get('/auth/users');
  return res.data;
}

export async function uploadEncryptedPrivateKey(data) {
  const res = await api.put('/auth/private-key', data);
  return res.data;
}

export async function fetchEncryptedPrivateKey() {
  const res = await api.get('/auth/private-key');
  return res.data;
}

// ==== Messages ====

export async function sendEncryptedMessage(payload) {
  // Payload must already match Message.js schema:
  // { receiverId, ciphertext, iv, macTag, sequenceNumber, clientTimestamp, signature, isKeyExchange? }
  const res = await api.post('/chat', payload);
  return res.data;
}

export async function fetchMessages(contactId) {
  const res = await api.get(`/chat/${contactId}`);
  return res.data;
}

// ==== Files ====

export async function uploadEncryptedFile(formData) {
  // formData must include:
  // - encryptedFile (binary)
  // - receiverId, originalName, encryptedFileKey, keyIV, keyMacTag, signature
  const res = await api.post('/file/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function downloadEncryptedFile(fileId) {
  const res = await api.get(`/file/download/${fileId}`, {
    responseType: 'arraybuffer',
  });

  const metadataHeader = res.headers['x-encrypted-file-metadata'];
  const metadata = metadataHeader ? JSON.parse(metadataHeader) : null;

  return {
    data: res.data,
    metadata,
    contentType: res.headers['content-type'],
    disposition: res.headers['content-disposition'],
  };
}


