/**
 * ChatInterface Component
 * 
 * Main messaging interface with:
 * - Contact list
 * - Message display
 * - Message input
 * - File sharing
 * - Key exchange management
 */

import { useState, useEffect, useMemo } from 'react';
import { Send, Shield, Key, LogOut, Info, AlertCircle } from 'lucide-react';
import { ContactList } from './ContactList';
import { MessageList } from './MessageList';
import { FileUpload } from './FileUpload';
import { CryptoLogger } from './CryptoLogger';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useEncryption } from '../hooks/useEncryption';
import { useKeyExchange } from '../hooks/useKeyExchange';
import { secureStorage } from '../services/SecureStorage';
import { useSocket } from '../hooks/useSocket';
import { sendEncryptedMessage, fetchMessages, fetchContacts, downloadEncryptedFile } from '../services/ApiClient';
import { initializeChatSession, updateSessionAfterSend, updateSessionAfterMessage, getNextOutgoingSequence } from '../utils/replay-protection';
import { cryptoService } from '../services/CryptoService';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
export function ChatInterface({
  userId,
  username,
  keyPair,
  onLogout
}) {
  const [contacts, setContacts] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [showKeyExchangeInfo, setShowKeyExchangeInfo] = useState(false);
  const {
    encryptMessage,
    decryptMessage,
    isEncrypting
  } = useEncryption();
  const {
    keyExchangeStatus,
    initiateKeyExchange,
    error: keyExchangeError
  } = useKeyExchange();

  // JWT from localStorage for socket auth
  const token = useMemo(() => localStorage.getItem('auth_token') || '', []);

  // Wire up real-time socket listener
  useSocket(token, {
    onNewMessage: async (encryptedMsg) => {
      try {
        // Find or create session for this sender
        const senderId = encryptedMsg.senderId?.toString?.() || encryptedMsg.senderId;
        let session = sessions.find((s) => s.participantId === senderId);
        if (!session || !session.sessionKey) {
          // Cannot decrypt without a session key – ignore or log
          console.warn('Received message for unknown or unkeyed session', senderId);
          return;
        }

        // Verify digital signature over message metadata using sender's long-term public key
        const contact = contacts.find((c) => c.id === senderId);
        let signatureValid = false;
        if (contact?.publicKey && encryptedMsg.signature) {
          try {
            const senderPublicKey = await cryptoService.importPublicKey(contact.publicKey);
            signatureValid = await cryptoService.verifyMessageSignature(
              {
                ciphertext: encryptedMsg.ciphertext,
                iv: encryptedMsg.iv,
                authTag: encryptedMsg.macTag,
                nonce: encryptedMsg.nonce,
                timestamp: encryptedMsg.clientTimestamp,
                sequenceNumber: encryptedMsg.sequenceNumber,
                senderId,
                recipientId: userId,
              },
              encryptedMsg.signature,
              senderPublicKey
            );
          } catch (e) {
            console.error('Failed to verify message signature:', e);
          }
        }

        if (!signatureValid) {
          console.warn('Received message with invalid or missing signature. Dropping.');
          return;
        }

        const decrypted = await decryptMessage(
          {
            ciphertext: encryptedMsg.ciphertext,
            iv: encryptedMsg.iv,
            authTag: encryptedMsg.macTag,
            nonce: encryptedMsg.nonce,
            timestamp: encryptedMsg.clientTimestamp,
            sequenceNumber: encryptedMsg.sequenceNumber,
            senderId: senderId,
            recipientId: userId,
          },
          session,
          userId,
          {
            skipReplayProtection: false,
            skipStrictMetadata: false,
          }
        );

        if (!decrypted) return;

        let message;
        // Try to detect file descriptor messages
        try {
          const maybeJson = JSON.parse(decrypted.plaintext);
          if (maybeJson && maybeJson.kind === 'file') {
            message = {
              id: encryptedMsg._id || `msg_${Date.now()}`,
              content: `📎 ${maybeJson.fileName}`,
              senderId: senderId,
              timestamp: decrypted.timestamp,
              sequenceNumber: decrypted.sequenceNumber,
              verified: decrypted.verified && signatureValid,
              isOwn: false,
              type: 'file',
              sessionId: session.sessionId,
              file: {
                fileName: maybeJson.fileName,
                fileSize: maybeJson.fileSize,
                fileId: maybeJson.fileId,
                timestamp: maybeJson.timestamp,
              },
              encrypted: encryptedMsg,
            };
          } else {
            message = {
              id: encryptedMsg._id || `msg_${Date.now()}`,
              content: decrypted.plaintext,
              senderId: senderId,
              timestamp: decrypted.timestamp,
              sequenceNumber: decrypted.sequenceNumber,
              verified: decrypted.verified && signatureValid,
              isOwn: false,
              type: 'text',
              sessionId: session.sessionId,
              encrypted: encryptedMsg,
            };
          }
        } catch {
          // Not JSON – treat as normal text message
          message = {
            id: encryptedMsg._id || `msg_${Date.now()}`,
            content: decrypted.plaintext,
            senderId: senderId,
            timestamp: decrypted.timestamp,
            sequenceNumber: decrypted.sequenceNumber,
            verified: decrypted.verified,
            isOwn: false,
            type: 'text',
            sessionId: session.sessionId,
            encrypted: encryptedMsg,
          };
        }

        // Update session replay-protection state (incoming sequence & lastActivity)
        const updatedSession = updateSessionAfterMessage(session, {
          sequenceNumber: decrypted.sequenceNumber,
          timestamp: decrypted.timestamp,
        });
        setSessions((prev) =>
          prev.map((s) => (s.sessionId === session.sessionId ? updatedSession : s))
        );
        if (activeSession?.sessionId === session.sessionId) {
          setActiveSession(updatedSession);
        }

        setMessages((prev) => [...prev, message]);
        await secureStorage.storeMessage(message);
      } catch (err) {
        console.error('Failed to process incoming message:', err);
      }
    },
  });

  // Load contacts from backend
  useEffect(() => {
    if (!userId) return;
    const loadContacts = async () => {
      try {
        const result = await fetchContacts();
        const normalized = result.map((contact) => ({
          id: contact._id,
          username: contact.username,
          publicKey: parsePublicKey(contact.publicKey),
          lastSeen: new Date(contact.updatedAt || Date.now()).getTime(),
        }));
        setContacts(normalized);

        // Persist contacts locally for offline access
        for (const contact of normalized) {
          await secureStorage.storeContact(contact);
        }
      } catch (error) {
        console.error('Failed to load contacts from server:', error);
        // Fall back to cached contacts
        const cached = await secureStorage.getContacts();
        setContacts(cached || []);
      }
    };

    loadContacts();
  }, [userId]);

  const parsePublicKey = (rawKey) => {
    if (!rawKey) return null;
    try {
      return typeof rawKey === 'string' ? JSON.parse(rawKey) : rawKey;
    } catch (error) {
      console.warn('Failed to parse contact public key:', error);
      return null;
    }
  };
  const handleSelectContact = async (contact) => {
    if (!contact.publicKey) {
      alert('This contact has not uploaded their public key yet. Ask them to log in and generate their keys.');
      return;
    }

    // Check if session exists
    let session = sessions.find(s => s.participantId === contact.id);
    if (!session) {
      // Create new session
      session = initializeChatSession(`session_${userId}_${contact.id}_${Date.now()}`, contact.id);

      // Initiate key exchange
      setShowKeyExchangeInfo(true);
      const enrichedContact = {
        ...contact,
        publicKey: contact.publicKey,
      };
      const result = await initiateKeyExchange(userId, keyPair.privateKey, keyPair.publicKeyJWK, enrichedContact);
      if (result) {
        session.sessionKey = result.sessionKey;
        session.keyExchangeStatus = 'COMPLETE';
        console.log('✅ Key exchange completed');
        console.log('📦 Key exchange packet (would be sent to contact):', result.packet);
      }
      setSessions([...sessions, session]);
      await secureStorage.storeSession(session);
    }
    setActiveSession(session);
    loadMessagesForSession(session, contact.id);
  };
  const loadMessagesForSession = async (session, contactId) => {
    const sessionId = session.sessionId;
    // Load from IndexedDB (offline/cache)
    const storedMessages = await secureStorage.getMessages(sessionId);
    setMessages(storedMessages);

    // Also fetch latest encrypted messages from backend and merge
    try {
      const remoteMessages = await fetchMessages(contactId);
      for (const m of remoteMessages) {
        const senderId = m.senderId.toString();
        const targetSession = session;
        if (!targetSession || !targetSession.sessionKey) continue;

        // Verify signature against sender's long-term public key
        const contact = contacts.find((c) => c.id === senderId);
        let signatureValid = false;
        if (contact?.publicKey && m.signature) {
          try {
            const senderPublicKey = await cryptoService.importPublicKey(contact.publicKey);
            signatureValid = await cryptoService.verifyMessageSignature(
              {
                ciphertext: m.ciphertext,
                iv: m.iv,
                authTag: m.macTag,
                nonce: m.nonce,
                timestamp: m.clientTimestamp,
                sequenceNumber: m.sequenceNumber,
                senderId,
                recipientId: userId,
              },
              m.signature,
              senderPublicKey
            );
          } catch (e) {
            console.error('Failed to verify history message signature:', e);
          }
        }

        if (!signatureValid) {
          console.warn('History message with invalid or missing signature skipped:', m._id);
          continue;
        }

        const decrypted = await decryptMessage(
          {
            ciphertext: m.ciphertext,
            iv: m.iv,
            authTag: m.macTag,
            nonce: m.nonce,
            timestamp: m.clientTimestamp,
            sequenceNumber: m.sequenceNumber,
            senderId,
            recipientId: userId,
          },
          targetSession,
          userId,
          {
            // History load: relax strict checks, don't use replay window
            skipReplayProtection: true,
            skipStrictMetadata: true,
          }
        );
        if (!decrypted) continue;

        let msgObj;

        // Detect and normalize file descriptor messages so they render as files,
        // not raw JSON text blobs in the UI
        try {
          const maybeJson = JSON.parse(decrypted.plaintext);
          if (maybeJson && maybeJson.kind === 'file') {
            msgObj = {
              id: m._id,
              content: `📎 ${maybeJson.fileName}`,
              senderId,
              timestamp: decrypted.timestamp,
              sequenceNumber: decrypted.sequenceNumber,
              verified: decrypted.verified && signatureValid,
              isOwn: senderId === userId,
              type: 'file',
              sessionId: targetSession.sessionId,
              file: {
                fileName: maybeJson.fileName,
                fileSize: maybeJson.fileSize,
                fileId: maybeJson.fileId,
                timestamp: maybeJson.timestamp,
              },
              encrypted: m,
            };
          } else {
            msgObj = {
              id: m._id,
              content: decrypted.plaintext,
              senderId,
              timestamp: decrypted.timestamp,
              sequenceNumber: decrypted.sequenceNumber,
              verified: decrypted.verified && signatureValid,
              isOwn: senderId === userId,
              type: 'text',
              sessionId: targetSession.sessionId,
              encrypted: m,
            };
          }
        } catch {
          // Not JSON – treat as a normal text message
          msgObj = {
            id: m._id,
            content: decrypted.plaintext,
            senderId,
            timestamp: decrypted.timestamp,
            sequenceNumber: decrypted.sequenceNumber,
            verified: decrypted.verified && signatureValid,
            isOwn: senderId === userId,
            type: 'text',
            sessionId: targetSession.sessionId,
            encrypted: m,
          };
        }

        // Keep incoming replay-protection state in sync with history
        const updatedSession = updateSessionAfterMessage(targetSession, {
          sequenceNumber: decrypted.sequenceNumber,
          timestamp: decrypted.timestamp,
        });

        // Update session in state so future live messages validate correctly
        setSessions((prev) =>
          prev.map((s) => (s.sessionId === updatedSession.sessionId ? updatedSession : s))
        );
        if (activeSession?.sessionId === updatedSession.sessionId) {
          setActiveSession(updatedSession);
        }

        setMessages((prev) =>
          prev.find((mm) => mm.id === msgObj.id) ? prev : [...prev, msgObj]
        );
        await secureStorage.storeMessage(msgObj);
      }
    } catch (err) {
      console.error('Failed to fetch message history from backend:', err);
    }
  };
  const handleSendMessage = async () => {
    if (!messageInput.trim() || !activeSession) return;
    if (!activeSession.sessionKey) {
      alert('Key exchange not complete');
      return;
    }
    try {
      // Encrypt message (client-side E2EE)
      const encryptedMsg = await encryptMessage(messageInput, activeSession, userId);
      if (!encryptedMsg) {
        alert('Message encryption failed');
        return;
      }
      console.log('🔒 Encrypted message:', encryptedMsg);

      // Sign message metadata with the user's long-term private key (ECDSA)
      const signature = await cryptoService.signMessage(
        {
          ...encryptedMsg,
          senderId: userId,
          recipientId: activeSession.participantId,
        },
        keyPair.privateKey
      );

      // Create message object
      const message = {
        id: `msg_${Date.now()}`,
        content: messageInput,
        senderId: userId,
        timestamp: encryptedMsg.timestamp,
        sequenceNumber: encryptedMsg.sequenceNumber,
        // Locally created and signed by us – treated as verified
        verified: true,
        isOwn: true,
        type: 'text',
        sessionId: activeSession.sessionId,
        encrypted: {
          ...encryptedMsg,
          signature,
        },
      };

      // Add to local messages
      setMessages([...messages, message]);

      // Store in IndexedDB
      await secureStorage.storeMessage(message);

      // Update session
      const updatedSession = updateSessionAfterSend(activeSession);
      setActiveSession(updatedSession);
      const updatedSessions = sessions.map(s => s.sessionId === activeSession.sessionId ? updatedSession : s);
      setSessions(updatedSessions);
      await secureStorage.storeSession(updatedSession);

      // Clear input
      setMessageInput('');

      // Send encrypted payload to backend for storage + relay
      try {
        await sendEncryptedMessage({
          receiverId: activeSession.participantId,
          ciphertext: encryptedMsg.ciphertext,
          iv: encryptedMsg.iv,
          macTag: encryptedMsg.authTag,
          nonce: encryptedMsg.nonce,
          sequenceNumber: encryptedMsg.sequenceNumber,
          clientTimestamp: encryptedMsg.timestamp,
          signature,
          isKeyExchange: false,
        });
      } catch (err) {
        console.error('Backend send failed:', err);
      }
    } catch (error) {
      console.error('Send message error:', error);
      alert('Failed to send message');
    }
  };
  // simulateReceiveMessage removed in favor of real Socket.io path
  const handleFileEncrypted = async encryptedFile => {
    if (!activeSession) return;
    console.log('📎 Encrypted file:', encryptedFile);
    const sequenceNumber = getNextOutgoingSequence(activeSession);

    // Local message for sender
    const localMessage = {
      id: `msg_${Date.now()}`,
      content: `📎 ${encryptedFile.fileName}`,
      senderId: userId,
      timestamp: encryptedFile.timestamp,
      sequenceNumber,
      verified: true,
      isOwn: true,
      type: 'file',
      sessionId: activeSession.sessionId,
      file: encryptedFile,
    };

    setMessages([...messages, localMessage]);
    await secureStorage.storeMessage(localMessage);

    // Also send a small encrypted descriptor message so the receiver can see the file
    try {
      const descriptor = {
        kind: 'file',
        fileName: encryptedFile.fileName,
        fileSize: encryptedFile.fileSize,
        fileId: encryptedFile.fileId, // to be set by upload handler
        timestamp: encryptedFile.timestamp,
      };

      const encryptedDesc = await encryptMessage(
        JSON.stringify(descriptor),
        activeSession,
        userId
      );

      if (encryptedDesc) {
        const fileDescriptorSignature = await cryptoService.signMessage(
          {
            ...encryptedDesc,
            senderId: userId,
            recipientId: activeSession.participantId,
          },
          keyPair.privateKey
        );

        await sendEncryptedMessage({
          receiverId: activeSession.participantId,
          ciphertext: encryptedDesc.ciphertext,
          iv: encryptedDesc.iv,
          macTag: encryptedDesc.authTag,
          nonce: encryptedDesc.nonce,
          sequenceNumber: encryptedDesc.sequenceNumber,
          clientTimestamp: encryptedDesc.timestamp,
          signature: fileDescriptorSignature,
          isKeyExchange: false,
        });
      }
    } catch (err) {
      console.error('Failed to send file descriptor message:', err);
    }

    const updatedSession = updateSessionAfterSend(activeSession);
    setActiveSession(updatedSession);
  };
  const handleFileDownload = async message => {
    try {
      if (!message.file?.fileId) {
        alert('File ID missing - cannot download.');
        return;
      }
      if (!activeSession || !activeSession.sessionKey) {
        alert('No active secure session - cannot decrypt file.');
        return;
      }

      const { data, metadata, contentType } = await downloadEncryptedFile(message.file.fileId);
      if (!metadata || !metadata.encryptedFileKey || !metadata.keyIV) {
        alert('Missing encrypted file metadata from server.');
        return;
      }

      const encryptedData = data; // ArrayBuffer of ciphertext+tag
      const encryptedFileKey = base64ToArrayBuffer(metadata.encryptedFileKey);
      const dataIV = new Uint8Array(base64ToArrayBuffer(metadata.keyIV)); // IV for file data

      const decryptedBuffer = await cryptoService.decryptFile(
        encryptedData,
        encryptedFileKey,
        activeSession.sessionKey.key,
        dataIV
      );

      const blob = new Blob([decryptedBuffer], {
        type: contentType || 'application/octet-stream'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = message.file?.fileName || 'encrypted-file';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download or decrypt file:', err);
      alert('Failed to download or decrypt file. See console for details.');
    }
  };
  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout? This will clear all session data.')) {
      await secureStorage.clearSessionData();
      onLogout();
    }
  };

  // Helper: base64 string -> ArrayBuffer
  function base64ToArrayBuffer(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }
  return /*#__PURE__*/_jsxs("div", {
    className: "h-screen flex flex-col bg-gray-50 overflow-hidden",
    children: [/*#__PURE__*/_jsx("div", {
      className: "bg-white border-b border-gray-200 px-6 py-4",
      children: /*#__PURE__*/_jsxs("div", {
        className: "flex items-center justify-between",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "flex items-center gap-3",
          children: [/*#__PURE__*/_jsx("div", {
            className: "w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white",
            children: username.charAt(0).toUpperCase()
          }), /*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx("h1", {
              className: "text-gray-900",
              children: username
            }), /*#__PURE__*/_jsx("p", {
              className: "text-sm text-gray-500",
              children: "End-to-End Encrypted Messenger"
            })]
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "flex items-center gap-2",
          children: [/*#__PURE__*/_jsxs("div", {
            className: "flex items-center gap-2 px-3 py-2 bg-green-50 rounded-lg",
            children: [/*#__PURE__*/_jsx(Shield, {
              className: "text-green-600",
              size: 18
            }), /*#__PURE__*/_jsx("span", {
              className: "text-sm text-green-800",
              children: "Secured with ECC P-384"
            })]
          }), /*#__PURE__*/_jsxs(Button, {
            onClick: handleLogout,
            variant: "outline",
            size: "sm",
            children: [/*#__PURE__*/_jsx(LogOut, {
              size: 18,
              className: "mr-2"
            }), "Logout"]
          })]
        })]
      })
    }), /*#__PURE__*/_jsxs("div", {
      className: "flex-1 flex overflow-hidden",
      children: [/*#__PURE__*/_jsx("div", {
        className: "w-80 flex-shrink-0",
        children: /*#__PURE__*/_jsx(ContactList, {
          contacts: contacts,
          sessions: sessions,
          activeSessionId: activeSession?.sessionId || null,
          onSelectContact: handleSelectContact
        })
      }), /*#__PURE__*/_jsx("div", {
        className: "flex-1 flex flex-col",
        children: activeSession ? /*#__PURE__*/_jsxs(_Fragment, {
          children: [/*#__PURE__*/_jsxs("div", {
            className: "bg-white border-b border-gray-200 px-6 py-4",
            children: [/*#__PURE__*/_jsxs("div", {
              className: "flex items-center justify-between",
              children: [/*#__PURE__*/_jsxs("div", {
                children: [/*#__PURE__*/_jsx("h2", {
                  className: "text-gray-900",
                  children: contacts.find(c => c.id === activeSession.participantId)?.username || 'Unknown'
                }), /*#__PURE__*/_jsxs("div", {
                  className: "flex items-center gap-2 text-sm text-gray-500",
                  children: [/*#__PURE__*/_jsx(Shield, {
                    size: 14,
                    className: "text-green-600"
                  }), /*#__PURE__*/_jsx("span", {
                    children: activeSession.keyExchangeStatus === 'COMPLETE' ? 'Secure connection established' : 'Establishing secure connection...'
                  })]
                })]
              }), /*#__PURE__*/_jsx(Button, {
                onClick: () => setShowKeyExchangeInfo(!showKeyExchangeInfo),
                variant: "ghost",
                size: "sm",
                children: /*#__PURE__*/_jsx(Info, {
                  size: 18
                })
              })]
            }), showKeyExchangeInfo && /*#__PURE__*/_jsx("div", {
              className: "mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4",
              children: /*#__PURE__*/_jsxs("div", {
                className: "flex gap-2",
                children: [/*#__PURE__*/_jsx(Key, {
                  className: "text-blue-600 flex-shrink-0",
                  size: 18
                }), /*#__PURE__*/_jsxs("div", {
                  className: "text-sm text-blue-800 flex-1",
                  children: [/*#__PURE__*/_jsxs("p", {
                    className: "mb-2",
                    children: [/*#__PURE__*/_jsx("strong", {
                      children: "Key Exchange Status:"
                    }), " ", activeSession.keyExchangeStatus]
                  }), /*#__PURE__*/_jsxs("div", {
                    className: "text-xs space-y-1",
                    children: [/*#__PURE__*/_jsx("p", {
                      children: "\u2705 ECDH ephemeral key pair generated"
                    }), /*#__PURE__*/_jsx("p", {
                      children: "\u2705 Shared secret derived"
                    }), /*#__PURE__*/_jsx("p", {
                      children: "\u2705 Session key established (AES-256-GCM)"
                    }), /*#__PURE__*/_jsxs("p", {
                      children: ["\u2705 Replay protection active (sequence: ", activeSession.outgoingSequence, ")"]
                    })]
                  })]
                })]
              })
            }), keyExchangeError && /*#__PURE__*/_jsx("div", {
              className: "mt-4 bg-red-50 border border-red-200 rounded-lg p-4",
              children: /*#__PURE__*/_jsxs("div", {
                className: "flex gap-2",
                children: [/*#__PURE__*/_jsx(AlertCircle, {
                  className: "text-red-600 flex-shrink-0",
                  size: 18
                }), /*#__PURE__*/_jsx("p", {
                  className: "text-sm text-red-800",
                  children: keyExchangeError
                })]
              })
            })]
          }), /*#__PURE__*/_jsx(MessageList, {
            messages: messages,
            currentUserId: userId,
            onFileClick: handleFileDownload
          }), /*#__PURE__*/_jsx("div", {
            className: "bg-white border-t border-gray-200 p-4",
            children: /*#__PURE__*/_jsxs("div", {
              className: "flex gap-2",
              children: [/*#__PURE__*/_jsx(Input, {
                value: messageInput,
                onChange: e => setMessageInput(e.target.value),
                onKeyDown: e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                },
                placeholder: "Type an encrypted message...",
                disabled: activeSession.keyExchangeStatus !== 'COMPLETE' || isEncrypting,
                className: "flex-1"
              }), /*#__PURE__*/_jsx(Button, {
                onClick: handleSendMessage,
                disabled: !messageInput.trim() || activeSession.keyExchangeStatus !== 'COMPLETE' || isEncrypting,
                children: /*#__PURE__*/_jsx(Send, {
                  size: 18
                })
              })]
            })
          }), /*#__PURE__*/_jsx(FileUpload, {
            session: activeSession,
            onFileEncrypted: handleFileEncrypted,
            disabled: activeSession.keyExchangeStatus !== 'COMPLETE'
          })]
        }) : /*#__PURE__*/_jsx("div", {
          className: "flex-1 flex items-center justify-center",
          children: /*#__PURE__*/_jsxs("div", {
            className: "text-center max-w-md",
            children: [/*#__PURE__*/_jsx("div", {
              className: "w-24 h-24 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center mx-auto mb-6",
              children: /*#__PURE__*/_jsx(Shield, {
                className: "text-blue-600",
                size: 48
              })
            }), /*#__PURE__*/_jsx("h2", {
              className: "text-gray-900 mb-2",
              children: "Welcome to Secure E2EE Messenger"
            }), /*#__PURE__*/_jsx("p", {
              className: "text-gray-600 mb-6",
              children: "Select a contact from the sidebar to start an end-to-end encrypted conversation."
            }), /*#__PURE__*/_jsxs("div", {
              className: "bg-gray-50 rounded-lg p-6 text-left",
              children: [/*#__PURE__*/_jsx("p", {
                className: "text-sm text-gray-700 mb-3",
                children: /*#__PURE__*/_jsx("strong", {
                  children: "Security Features:"
                })
              }), /*#__PURE__*/_jsxs("ul", {
                className: "text-sm text-gray-600 space-y-2",
                children: [/*#__PURE__*/_jsxs("li", {
                  className: "flex items-start gap-2",
                  children: [/*#__PURE__*/_jsx(Shield, {
                    className: "text-green-600 flex-shrink-0 mt-0.5",
                    size: 16
                  }), /*#__PURE__*/_jsx("span", {
                    children: "ECC P-384 asymmetric encryption"
                  })]
                }), /*#__PURE__*/_jsxs("li", {
                  className: "flex items-start gap-2",
                  children: [/*#__PURE__*/_jsx(Shield, {
                    className: "text-green-600 flex-shrink-0 mt-0.5",
                    size: 16
                  }), /*#__PURE__*/_jsx("span", {
                    children: "AES-256-GCM authenticated encryption"
                  })]
                }), /*#__PURE__*/_jsxs("li", {
                  className: "flex items-start gap-2",
                  children: [/*#__PURE__*/_jsx(Shield, {
                    className: "text-green-600 flex-shrink-0 mt-0.5",
                    size: 16
                  }), /*#__PURE__*/_jsx("span", {
                    children: "ECDH key exchange protocol"
                  })]
                }), /*#__PURE__*/_jsxs("li", {
                  className: "flex items-start gap-2",
                  children: [/*#__PURE__*/_jsx(Shield, {
                    className: "text-green-600 flex-shrink-0 mt-0.5",
                    size: 16
                  }), /*#__PURE__*/_jsx("span", {
                    children: "Replay attack protection"
                  })]
                }), /*#__PURE__*/_jsxs("li", {
                  className: "flex items-start gap-2",
                  children: [/*#__PURE__*/_jsx(Shield, {
                    className: "text-green-600 flex-shrink-0 mt-0.5",
                    size: 16
                  }), /*#__PURE__*/_jsx("span", {
                    children: "Message integrity verification"
                  })]
                })]
              })]
            })]
          })
        })
      })]
    }), /*#__PURE__*/_jsx(CryptoLogger, {})]
  });
}