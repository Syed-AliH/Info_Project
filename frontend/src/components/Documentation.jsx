/**
 * Documentation Component
 * 
 * Provides comprehensive technical documentation and flow diagrams
 * for the E2EE messaging system
 */

import { useState } from 'react';
import { Book, Shield, Key, Lock, FileText, GitBranch, CheckCircle } from 'lucide-react';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function Documentation() {
  const [activeTab, setActiveTab] = useState('overview');
  return /*#__PURE__*/_jsxs("div", {
    className: "min-h-screen bg-gray-50",
    children: [/*#__PURE__*/_jsx("div", {
      className: "bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12",
      children: /*#__PURE__*/_jsx("div", {
        className: "container mx-auto px-6",
        children: /*#__PURE__*/_jsxs("div", {
          className: "flex items-center gap-4 mb-4",
          children: [/*#__PURE__*/_jsx(Book, {
            size: 48
          }), /*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx("h1", {
              className: "text-white mb-2",
              children: "E2EE Messenger Technical Documentation"
            }), /*#__PURE__*/_jsx("p", {
              className: "text-blue-100",
              children: "Complete architectural overview and cryptographic workflows"
            })]
          })]
        })
      })
    }), /*#__PURE__*/_jsx("div", {
      className: "bg-white border-b border-gray-200 sticky top-0 z-10",
      children: /*#__PURE__*/_jsx("div", {
        className: "container mx-auto px-6",
        children: /*#__PURE__*/_jsx("div", {
          className: "flex gap-1 overflow-x-auto",
          children: [{
            id: 'overview',
            label: 'Overview',
            icon: Book
          }, {
            id: 'registration',
            label: 'Registration Flow',
            icon: Key
          }, {
            id: 'encryption',
            label: 'Message Encryption',
            icon: Lock
          }, {
            id: 'key-exchange',
            label: 'Key Exchange',
            icon: GitBranch
          }, {
            id: 'file-sharing',
            label: 'File Sharing',
            icon: FileText
          }, {
            id: 'security',
            label: 'Security Mechanisms',
            icon: Shield
          }].map(tab => {
            const Icon = tab.icon;
            return /*#__PURE__*/_jsxs("button", {
              onClick: () => setActiveTab(tab.id),
              className: `flex items-center gap-2 px-6 py-4 border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-600 hover:text-gray-900'}`,
              children: [/*#__PURE__*/_jsx(Icon, {
                size: 18
              }), /*#__PURE__*/_jsx("span", {
                children: tab.label
              })]
            }, tab.id);
          })
        })
      })
    }), /*#__PURE__*/_jsxs("div", {
      className: "container mx-auto px-6 py-12",
      children: [activeTab === 'overview' && /*#__PURE__*/_jsx(OverviewTab, {}), activeTab === 'registration' && /*#__PURE__*/_jsx(RegistrationFlowTab, {}), activeTab === 'encryption' && /*#__PURE__*/_jsx(EncryptionFlowTab, {}), activeTab === 'key-exchange' && /*#__PURE__*/_jsx(KeyExchangeTab, {}), activeTab === 'file-sharing' && /*#__PURE__*/_jsx(FileSharingTab, {}), activeTab === 'security' && /*#__PURE__*/_jsx(SecurityTab, {})]
    })]
  });
}
function OverviewTab() {
  return /*#__PURE__*/_jsxs("div", {
    className: "space-y-8",
    children: [/*#__PURE__*/_jsxs("div", {
      children: [/*#__PURE__*/_jsx("h2", {
        className: "text-gray-900 mb-4",
        children: "System Architecture Overview"
      }), /*#__PURE__*/_jsx("p", {
        className: "text-gray-600 mb-6",
        children: "This E2EE messaging system implements a complete end-to-end encrypted messaging solution using only the Web Crypto API (SubtleCrypto). No third-party cryptographic libraries are used."
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-white rounded-lg shadow-sm border border-gray-200 p-8",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-gray-900 mb-6",
        children: "Component Architecture"
      }), /*#__PURE__*/_jsxs("div", {
        className: "space-y-6",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "bg-blue-50 rounded-lg p-6 border-2 border-blue-200",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-blue-900 mb-4",
            children: "UI Layer"
          }), /*#__PURE__*/_jsx("div", {
            className: "grid grid-cols-3 gap-4",
            children: ['AuthScreen', 'ChatInterface', 'KeyManager'].map(comp => /*#__PURE__*/_jsx("div", {
              className: "bg-white rounded p-3 text-center text-sm border border-blue-200",
              children: comp
            }, comp))
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "bg-purple-50 rounded-lg p-6 border-2 border-purple-200",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-purple-900 mb-4",
            children: "Business Logic Layer (Hooks)"
          }), /*#__PURE__*/_jsx("div", {
            className: "grid grid-cols-2 gap-4",
            children: ['useEncryption', 'useKeyExchange'].map(hook => /*#__PURE__*/_jsx("div", {
              className: "bg-white rounded p-3 text-center text-sm border border-purple-200",
              children: hook
            }, hook))
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "bg-green-50 rounded-lg p-6 border-2 border-green-200",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-green-900 mb-4",
            children: "Service Layer"
          }), /*#__PURE__*/_jsx("div", {
            className: "grid grid-cols-2 gap-4",
            children: ['CryptoService', 'SecureStorage'].map(service => /*#__PURE__*/_jsx("div", {
              className: "bg-white rounded p-3 text-center text-sm border border-green-200",
              children: service
            }, service))
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "bg-yellow-50 rounded-lg p-6 border-2 border-yellow-200",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-yellow-900 mb-4",
            children: "Browser APIs"
          }), /*#__PURE__*/_jsx("div", {
            className: "grid grid-cols-2 gap-4",
            children: ['Web Crypto API (SubtleCrypto)', 'IndexedDB'].map(api => /*#__PURE__*/_jsx("div", {
              className: "bg-white rounded p-3 text-center text-sm border border-yellow-200",
              children: api
            }, api))
          })]
        })]
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-white rounded-lg shadow-sm border border-gray-200 p-8",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-gray-900 mb-6",
        children: "Cryptographic Algorithms"
      }), /*#__PURE__*/_jsxs("div", {
        className: "grid md:grid-cols-2 gap-6",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "border-l-4 border-blue-600 pl-4",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "Asymmetric Encryption"
          }), /*#__PURE__*/_jsxs("p", {
            className: "text-sm text-gray-600 mb-2",
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Algorithm:"
            }), " ECC P-384 (ECDSA)"]
          }), /*#__PURE__*/_jsxs("p", {
            className: "text-sm text-gray-600",
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Usage:"
            }), " Long-term identity keys, digital signatures"]
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "border-l-4 border-purple-600 pl-4",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "Symmetric Encryption"
          }), /*#__PURE__*/_jsxs("p", {
            className: "text-sm text-gray-600 mb-2",
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Algorithm:"
            }), " AES-256-GCM"]
          }), /*#__PURE__*/_jsxs("p", {
            className: "text-sm text-gray-600",
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Usage:"
            }), " Message and file encryption"]
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "border-l-4 border-green-600 pl-4",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "Key Exchange"
          }), /*#__PURE__*/_jsxs("p", {
            className: "text-sm text-gray-600 mb-2",
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Algorithm:"
            }), " ECDH P-384"]
          }), /*#__PURE__*/_jsxs("p", {
            className: "text-sm text-gray-600",
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Usage:"
            }), " Deriving shared session keys"]
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "border-l-4 border-yellow-600 pl-4",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "Key Derivation"
          }), /*#__PURE__*/_jsxs("p", {
            className: "text-sm text-gray-600 mb-2",
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Algorithm:"
            }), " PBKDF2 (100,000 iterations)"]
          }), /*#__PURE__*/_jsxs("p", {
            className: "text-sm text-gray-600",
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Usage:"
            }), " Deriving encryption keys from passwords"]
          })]
        })]
      })]
    })]
  });
}
function RegistrationFlowTab() {
  return /*#__PURE__*/_jsxs("div", {
    className: "space-y-8",
    children: [/*#__PURE__*/_jsxs("div", {
      children: [/*#__PURE__*/_jsx("h2", {
        className: "text-gray-900 mb-4",
        children: "User Registration & Key Generation Flow"
      }), /*#__PURE__*/_jsx("p", {
        className: "text-gray-600",
        children: "This diagram shows the complete flow from user registration through key generation and secure storage."
      })]
    }), /*#__PURE__*/_jsx("div", {
      className: "bg-white rounded-lg shadow-sm border border-gray-200 p-8",
      children: /*#__PURE__*/_jsx("div", {
        className: "space-y-6",
        children: [{
          step: 1,
          title: 'User Registration',
          description: 'User provides username and password (minimum 8 characters)',
          component: 'AuthScreen',
          code: 'handleSubmit()'
        }, {
          step: 2,
          title: 'Trigger Key Generation',
          description: 'System initiates KeyManager in "generate" mode',
          component: 'App',
          code: 'setAppState("key-management")'
        }, {
          step: 3,
          title: 'Generate ECC Key Pair',
          description: 'Generate P-384 ECDSA key pair using Web Crypto API',
          component: 'CryptoService',
          code: 'window.crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-384" })'
        }, {
          step: 4,
          title: 'Export Private Key',
          description: 'Export private key to JWK format for storage',
          component: 'CryptoService',
          code: 'crypto.exportKey("jwk", privateKey)'
        }, {
          step: 5,
          title: 'Derive Encryption Key from Password',
          description: 'Use PBKDF2 with 100,000 iterations to derive AES-256 key',
          component: 'CryptoService',
          code: 'deriveKeyFromPassword(password, salt, 100000)'
        }, {
          step: 6,
          title: 'Encrypt Private Key',
          description: 'Encrypt JWK with password-derived key using AES-256-GCM',
          component: 'CryptoService',
          code: 'crypto.encrypt({ name: "AES-GCM", iv }, encryptionKey, privateKeyJWK)'
        }, {
          step: 7,
          title: 'Store in IndexedDB',
          description: 'Store encrypted private key + salt + IV in IndexedDB',
          component: 'SecureStorage',
          code: 'storePrivateKey(userId, privateKey, password)'
        }, {
          step: 8,
          title: 'Store Public Key',
          description: 'Store public key (unencrypted) for sharing with contacts',
          component: 'SecureStorage',
          code: 'storePublicKey(userId, publicKeyJWK)'
        }, {
          step: 9,
          title: 'Complete Registration',
          description: 'Proceed to chat interface with loaded keys',
          component: 'App',
          code: 'setAppState("chat")'
        }].map(item => /*#__PURE__*/_jsxs("div", {
          className: "flex gap-6 items-start p-6 bg-gray-50 rounded-lg border border-gray-200",
          children: [/*#__PURE__*/_jsx("div", {
            className: "flex-shrink-0",
            children: /*#__PURE__*/_jsx("div", {
              className: "w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center",
              children: item.step
            })
          }), /*#__PURE__*/_jsxs("div", {
            className: "flex-1",
            children: [/*#__PURE__*/_jsx("h4", {
              className: "text-gray-900 mb-2",
              children: item.title
            }), /*#__PURE__*/_jsx("p", {
              className: "text-sm text-gray-600 mb-3",
              children: item.description
            }), /*#__PURE__*/_jsxs("div", {
              className: "bg-white rounded p-3 border border-gray-200",
              children: [/*#__PURE__*/_jsxs("p", {
                className: "text-xs text-gray-500 mb-1",
                children: ["Component: ", item.component]
              }), /*#__PURE__*/_jsx("code", {
                className: "text-xs text-blue-600 break-all",
                children: item.code
              })]
            })]
          })]
        }, item.step))
      })
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-yellow-50 border border-yellow-200 rounded-lg p-6",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-yellow-900 mb-4",
        children: "\uD83D\uDD12 Security Considerations"
      }), /*#__PURE__*/_jsxs("ul", {
        className: "space-y-2 text-sm text-yellow-800",
        children: [/*#__PURE__*/_jsxs("li", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(CheckCircle, {
            className: "flex-shrink-0 text-yellow-600",
            size: 18
          }), /*#__PURE__*/_jsx("span", {
            children: "Password never stored in plaintext - only used for key derivation"
          })]
        }), /*#__PURE__*/_jsxs("li", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(CheckCircle, {
            className: "flex-shrink-0 text-yellow-600",
            size: 18
          }), /*#__PURE__*/_jsx("span", {
            children: "Private key only exists in plaintext during active crypto operations"
          })]
        }), /*#__PURE__*/_jsxs("li", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(CheckCircle, {
            className: "flex-shrink-0 text-yellow-600",
            size: 18
          }), /*#__PURE__*/_jsx("span", {
            children: "Salt is randomly generated and stored with encrypted key"
          })]
        }), /*#__PURE__*/_jsxs("li", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(CheckCircle, {
            className: "flex-shrink-0 text-yellow-600",
            size: 18
          }), /*#__PURE__*/_jsx("span", {
            children: "IV is unique for each encryption operation"
          })]
        }), /*#__PURE__*/_jsxs("li", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(CheckCircle, {
            className: "flex-shrink-0 text-yellow-600",
            size: 18
          }), /*#__PURE__*/_jsx("span", {
            children: "IndexedDB provides origin-isolated storage"
          })]
        })]
      })]
    })]
  });
}
function EncryptionFlowTab() {
  return /*#__PURE__*/_jsxs("div", {
    className: "space-y-8",
    children: [/*#__PURE__*/_jsxs("div", {
      children: [/*#__PURE__*/_jsx("h2", {
        className: "text-gray-900 mb-4",
        children: "Message Encryption & Decryption Workflow"
      }), /*#__PURE__*/_jsx("p", {
        className: "text-gray-600",
        children: "Detailed flow showing how messages are encrypted before sending and decrypted upon receiving."
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-white rounded-lg shadow-sm border border-gray-200 p-8",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-gray-900 mb-6",
        children: "\uD83D\uDCE4 Encryption Flow (Sending)"
      }), /*#__PURE__*/_jsx("div", {
        className: "space-y-4",
        children: [{
          step: 'Input',
          desc: 'Plaintext message from user',
          data: '"Hello, this is a secret message!"'
        }, {
          step: 'Generate IV',
          desc: 'Generate random 96-bit IV for GCM mode',
          data: 'window.crypto.getRandomValues(new Uint8Array(12))'
        }, {
          step: 'Generate Nonce',
          desc: 'Generate random nonce for replay protection',
          data: 'window.crypto.getRandomValues(new Uint8Array(16))'
        }, {
          step: 'Get Sequence Number',
          desc: 'Increment outgoing sequence counter',
          data: 'session.outgoingSequence + 1'
        }, {
          step: 'Encrypt with AES-256-GCM',
          desc: 'Encrypt plaintext with session key',
          data: 'crypto.subtle.encrypt({ name: "AES-GCM", iv, tagLength: 128 }, sessionKey, plaintext)'
        }, {
          step: 'Create Message Object',
          desc: 'Package ciphertext with metadata',
          data: '{ ciphertext, iv, authTag, timestamp, sequenceNumber, nonce, senderId, recipientId }'
        }, {
          step: 'Output',
          desc: 'Encrypted message ready for transmission',
          data: 'Base64-encoded ciphertext + IV + auth tag + metadata'
        }].map((item, idx) => /*#__PURE__*/_jsxs("div", {
          className: "flex items-start gap-4",
          children: [/*#__PURE__*/_jsx("div", {
            className: "flex-shrink-0 w-32 pt-1",
            children: /*#__PURE__*/_jsx("span", {
              className: "text-sm text-blue-600",
              children: item.step
            })
          }), /*#__PURE__*/_jsx("div", {
            className: "flex-1",
            children: /*#__PURE__*/_jsxs("div", {
              className: "bg-gray-50 rounded-lg p-4 border border-gray-200",
              children: [/*#__PURE__*/_jsx("p", {
                className: "text-sm text-gray-700 mb-2",
                children: item.desc
              }), /*#__PURE__*/_jsx("code", {
                className: "text-xs text-purple-600 break-all",
                children: item.data
              })]
            })
          }), idx < 6 && /*#__PURE__*/_jsx("div", {
            className: "flex-shrink-0 text-gray-400",
            children: "\u2193"
          })]
        }, idx))
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-white rounded-lg shadow-sm border border-gray-200 p-8",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-gray-900 mb-6",
        children: "\uD83D\uDCE5 Decryption Flow (Receiving)"
      }), /*#__PURE__*/_jsx("div", {
        className: "space-y-4",
        children: [{
          step: 'Input',
          desc: 'Received encrypted message object',
          data: '{ ciphertext, iv, authTag, timestamp, sequenceNumber, nonce, ... }'
        }, {
          step: 'Validate Metadata',
          desc: 'Check recipient ID and required fields',
          data: 'validateMessageMetadata(message, currentUserId)'
        }, {
          step: 'Replay Protection',
          desc: 'Verify sequence number, timestamp, and nonce',
          data: 'validateIncomingMessage(message, session)'
        }, {
          step: 'Decrypt with AES-256-GCM',
          desc: 'Decrypt and verify authentication tag',
          data: 'crypto.subtle.decrypt({ name: "AES-GCM", iv, tagLength: 128 }, sessionKey, ciphertext)'
        }, {
          step: 'Update Session State',
          desc: 'Update sequence counter ONLY if successful',
          data: 'session.incomingSequence = message.sequenceNumber'
        }, {
          step: 'Output',
          desc: 'Decrypted plaintext message',
          data: '"Hello, this is a secret message!"'
        }].map((item, idx) => /*#__PURE__*/_jsxs("div", {
          className: "flex items-start gap-4",
          children: [/*#__PURE__*/_jsx("div", {
            className: "flex-shrink-0 w-32 pt-1",
            children: /*#__PURE__*/_jsx("span", {
              className: "text-sm text-green-600",
              children: item.step
            })
          }), /*#__PURE__*/_jsx("div", {
            className: "flex-1",
            children: /*#__PURE__*/_jsxs("div", {
              className: "bg-gray-50 rounded-lg p-4 border border-gray-200",
              children: [/*#__PURE__*/_jsx("p", {
                className: "text-sm text-gray-700 mb-2",
                children: item.desc
              }), /*#__PURE__*/_jsx("code", {
                className: "text-xs text-purple-600 break-all",
                children: item.data
              })]
            })
          }), idx < 5 && /*#__PURE__*/_jsx("div", {
            className: "flex-shrink-0 text-gray-400",
            children: "\u2193"
          })]
        }, idx))
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-green-50 border border-green-200 rounded-lg p-6",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-green-900 mb-4",
        children: "\u2705 Why AES-256-GCM?"
      }), /*#__PURE__*/_jsxs("ul", {
        className: "space-y-2 text-sm text-green-800",
        children: [/*#__PURE__*/_jsxs("li", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(CheckCircle, {
            className: "flex-shrink-0 text-green-600",
            size: 18
          }), /*#__PURE__*/_jsxs("span", {
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Confidentiality:"
            }), " Message content is encrypted"]
          })]
        }), /*#__PURE__*/_jsxs("li", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(CheckCircle, {
            className: "flex-shrink-0 text-green-600",
            size: 18
          }), /*#__PURE__*/_jsxs("span", {
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Integrity:"
            }), " Authentication tag prevents tampering"]
          })]
        }), /*#__PURE__*/_jsxs("li", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(CheckCircle, {
            className: "flex-shrink-0 text-green-600",
            size: 18
          }), /*#__PURE__*/_jsxs("span", {
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Authenticity:"
            }), " Verifies message came from sender"]
          })]
        }), /*#__PURE__*/_jsxs("li", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(CheckCircle, {
            className: "flex-shrink-0 text-green-600",
            size: 18
          }), /*#__PURE__*/_jsxs("span", {
            children: [/*#__PURE__*/_jsx("strong", {
              children: "Performance:"
            }), " Hardware-accelerated on most platforms"]
          })]
        })]
      })]
    })]
  });
}
function KeyExchangeTab() {
  return /*#__PURE__*/_jsxs("div", {
    className: "space-y-8",
    children: [/*#__PURE__*/_jsxs("div", {
      children: [/*#__PURE__*/_jsx("h2", {
        className: "text-gray-900 mb-4",
        children: "ECDH Key Exchange Protocol"
      }), /*#__PURE__*/_jsx("p", {
        className: "text-gray-600",
        children: "This protocol establishes a shared session key between two users using Elliptic Curve Diffie-Hellman."
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-white rounded-lg shadow-sm border border-gray-200 p-8",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-gray-900 mb-6",
        children: "Protocol Flow"
      }), /*#__PURE__*/_jsxs("div", {
        className: "grid md:grid-cols-2 gap-8",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "space-y-4",
          children: [/*#__PURE__*/_jsx("div", {
            className: "bg-blue-50 rounded-lg p-4 border-2 border-blue-200",
            children: /*#__PURE__*/_jsx("h4", {
              className: "text-blue-900 mb-2",
              children: "\uD83D\uDC64 User A (Initiator)"
            })
          }), ['Fetch User B\'s public key', 'Generate ephemeral ECDH key pair', 'Derive shared secret: ECDH(A_ephemeral_private, B_public)', 'Derive session key: AES-256 from shared secret', 'Create packet: { ephemeralPublicKey, nonce, timestamp }', 'Sign packet with A\'s long-term private key', 'Send signed packet to User B'].map((step, idx) => /*#__PURE__*/_jsxs("div", {
            className: "flex items-start gap-3",
            children: [/*#__PURE__*/_jsx("div", {
              className: "flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm",
              children: idx + 1
            }), /*#__PURE__*/_jsx("div", {
              className: "flex-1 bg-white rounded-lg p-3 border border-blue-200",
              children: /*#__PURE__*/_jsx("p", {
                className: "text-sm text-gray-700",
                children: step
              })
            })]
          }, idx))]
        }), /*#__PURE__*/_jsxs("div", {
          className: "space-y-4",
          children: [/*#__PURE__*/_jsx("div", {
            className: "bg-purple-50 rounded-lg p-4 border-2 border-purple-200",
            children: /*#__PURE__*/_jsx("h4", {
              className: "text-purple-900 mb-2",
              children: "\uD83D\uDC64 User B (Responder)"
            })
          }), ['Receive signed packet from User A', 'Verify signature using A\'s long-term public key', 'Validate timestamp (max 5 minutes old)', 'Import A\'s ephemeral public key', 'Derive shared secret: ECDH(B_private, A_ephemeral_public)', 'Derive session key: AES-256 from shared secret', 'Session key established! ✅'].map((step, idx) => /*#__PURE__*/_jsxs("div", {
            className: "flex items-start gap-3",
            children: [/*#__PURE__*/_jsx("div", {
              className: "flex-shrink-0 w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-sm",
              children: idx + 1
            }), /*#__PURE__*/_jsx("div", {
              className: "flex-1 bg-white rounded-lg p-3 border border-purple-200",
              children: /*#__PURE__*/_jsx("p", {
                className: "text-sm text-gray-700",
                children: step
              })
            })]
          }, idx))]
        })]
      }), /*#__PURE__*/_jsx("div", {
        className: "mt-8 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 border-2 border-green-200",
        children: /*#__PURE__*/_jsxs("div", {
          className: "text-center",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "\u2705 Key Exchange Complete"
          }), /*#__PURE__*/_jsxs("p", {
            className: "text-sm text-gray-600",
            children: ["Both users now have the ", /*#__PURE__*/_jsx("strong", {
              children: "same shared session key"
            }), " (AES-256-GCM)", /*#__PURE__*/_jsx("br", {}), "without ever transmitting it over the network!"]
          })]
        })
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-white rounded-lg shadow-sm border border-gray-200 p-8",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-gray-900 mb-6",
        children: "\uD83D\uDD12 Security Properties"
      }), /*#__PURE__*/_jsxs("div", {
        className: "grid md:grid-cols-2 gap-6",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "border-l-4 border-green-600 pl-4",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "Perfect Forward Secrecy"
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-gray-600",
            children: "Ephemeral keys ensure that compromising long-term keys doesn't compromise past sessions."
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "border-l-4 border-blue-600 pl-4",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "Authentication"
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-gray-600",
            children: "Digital signatures prevent man-in-the-middle attacks by verifying sender identity."
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "border-l-4 border-purple-600 pl-4",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "Replay Protection"
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-gray-600",
            children: "Nonce and timestamp prevent attackers from replaying old key exchange packets."
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "border-l-4 border-yellow-600 pl-4",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "No Key Transmission"
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-gray-600",
            children: "Session key is derived independently by both parties - never sent over the network."
          })]
        })]
      })]
    })]
  });
}
function FileSharingTab() {
  return /*#__PURE__*/_jsxs("div", {
    className: "space-y-8",
    children: [/*#__PURE__*/_jsxs("div", {
      children: [/*#__PURE__*/_jsx("h2", {
        className: "text-gray-900 mb-4",
        children: "Encrypted File Sharing Workflow"
      }), /*#__PURE__*/_jsx("p", {
        className: "text-gray-600",
        children: "Files are encrypted with ephemeral keys for maximum security."
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-white rounded-lg shadow-sm border border-gray-200 p-8",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-gray-900 mb-6",
        children: "\uD83D\uDCE4 File Upload (Encryption)"
      }), /*#__PURE__*/_jsx("div", {
        className: "space-y-4",
        children: [{
          step: 1,
          title: 'Select File',
          desc: 'User selects file from local filesystem',
          tech: 'FileReader API'
        }, {
          step: 2,
          title: 'Generate Ephemeral File Key',
          desc: 'Create unique AES-256 key for this file only',
          tech: 'crypto.subtle.generateKey({ name: "AES-GCM", length: 256 })'
        }, {
          step: 3,
          title: 'Read File',
          desc: 'Read file as ArrayBuffer',
          tech: 'file.arrayBuffer()'
        }, {
          step: 4,
          title: 'Encrypt File Data',
          desc: 'Encrypt file content with ephemeral key',
          tech: 'crypto.subtle.encrypt({ name: "AES-GCM", iv }, fileKey, fileData)'
        }, {
          step: 5,
          title: 'Encrypt File Key',
          desc: 'Encrypt the file key with session key',
          tech: 'crypto.subtle.encrypt({ name: "AES-GCM", iv }, sessionKey, fileKey)'
        }, {
          step: 6,
          title: 'Upload',
          desc: 'Send encrypted file data + encrypted file key to server',
          tech: 'Backend API (not implemented in frontend)'
        }].map(item => /*#__PURE__*/_jsxs("div", {
          className: "flex items-start gap-4",
          children: [/*#__PURE__*/_jsx("div", {
            className: "flex-shrink-0 w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center",
            children: item.step
          }), /*#__PURE__*/_jsxs("div", {
            className: "flex-1",
            children: [/*#__PURE__*/_jsx("h4", {
              className: "text-gray-900 mb-1",
              children: item.title
            }), /*#__PURE__*/_jsx("p", {
              className: "text-sm text-gray-600 mb-2",
              children: item.desc
            }), /*#__PURE__*/_jsx("code", {
              className: "text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded",
              children: item.tech
            })]
          })]
        }, item.step))
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-white rounded-lg shadow-sm border border-gray-200 p-8",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-gray-900 mb-6",
        children: "\uD83D\uDCE5 File Download (Decryption)"
      }), /*#__PURE__*/_jsx("div", {
        className: "space-y-4",
        children: [{
          step: 1,
          title: 'Download Encrypted File',
          desc: 'Fetch encrypted file data + encrypted file key from server',
          tech: 'Backend API'
        }, {
          step: 2,
          title: 'Decrypt File Key',
          desc: 'Decrypt the file key using session key',
          tech: 'crypto.subtle.decrypt({ name: "AES-GCM", iv }, sessionKey, encryptedFileKey)'
        }, {
          step: 3,
          title: 'Import File Key',
          desc: 'Import decrypted key as CryptoKey',
          tech: 'crypto.subtle.importKey("jwk", fileKeyJWK, { name: "AES-GCM" })'
        }, {
          step: 4,
          title: 'Decrypt File Data',
          desc: 'Decrypt file content with file key',
          tech: 'crypto.subtle.decrypt({ name: "AES-GCM", iv }, fileKey, encryptedData)'
        }, {
          step: 5,
          title: 'Create Blob',
          desc: 'Convert decrypted data to Blob',
          tech: 'new Blob([decryptedData], { type: fileType })'
        }, {
          step: 6,
          title: 'Download',
          desc: 'Offer decrypted file for download',
          tech: 'URL.createObjectURL(blob) + <a download>'
        }].map(item => /*#__PURE__*/_jsxs("div", {
          className: "flex items-start gap-4",
          children: [/*#__PURE__*/_jsx("div", {
            className: "flex-shrink-0 w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center",
            children: item.step
          }), /*#__PURE__*/_jsxs("div", {
            className: "flex-1",
            children: [/*#__PURE__*/_jsx("h4", {
              className: "text-gray-900 mb-1",
              children: item.title
            }), /*#__PURE__*/_jsx("p", {
              className: "text-sm text-gray-600 mb-2",
              children: item.desc
            }), /*#__PURE__*/_jsx("code", {
              className: "text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded",
              children: item.tech
            })]
          })]
        }, item.step))
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-blue-50 border border-blue-200 rounded-lg p-6",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-blue-900 mb-4",
        children: "\uD83D\uDD12 Why Ephemeral File Keys?"
      }), /*#__PURE__*/_jsxs("ul", {
        className: "space-y-2 text-sm text-blue-800",
        children: [/*#__PURE__*/_jsxs("li", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(CheckCircle, {
            className: "flex-shrink-0 text-blue-600",
            size: 18
          }), /*#__PURE__*/_jsx("span", {
            children: "Each file has unique encryption key (isolation)"
          })]
        }), /*#__PURE__*/_jsxs("li", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(CheckCircle, {
            className: "flex-shrink-0 text-blue-600",
            size: 18
          }), /*#__PURE__*/_jsx("span", {
            children: "Compromising one file key doesn't affect others"
          })]
        }), /*#__PURE__*/_jsxs("li", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(CheckCircle, {
            className: "flex-shrink-0 text-blue-600",
            size: 18
          }), /*#__PURE__*/_jsx("span", {
            children: "File key is encrypted with session key (double encryption)"
          })]
        }), /*#__PURE__*/_jsxs("li", {
          className: "flex gap-2",
          children: [/*#__PURE__*/_jsx(CheckCircle, {
            className: "flex-shrink-0 text-blue-600",
            size: 18
          }), /*#__PURE__*/_jsx("span", {
            children: "Server never has access to plaintext file or file key"
          })]
        })]
      })]
    })]
  });
}
function SecurityTab() {
  return /*#__PURE__*/_jsxs("div", {
    className: "space-y-8",
    children: [/*#__PURE__*/_jsxs("div", {
      children: [/*#__PURE__*/_jsx("h2", {
        className: "text-gray-900 mb-4",
        children: "Security Mechanisms & Defense Layers"
      }), /*#__PURE__*/_jsx("p", {
        className: "text-gray-600",
        children: "Multiple layers of security protect against various attack vectors."
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-white rounded-lg shadow-sm border border-gray-200 p-8",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-gray-900 mb-6",
        children: "\uD83D\uDEE1\uFE0F Replay Attack Protection"
      }), /*#__PURE__*/_jsxs("div", {
        className: "space-y-6",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "border-l-4 border-blue-600 pl-4",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "Sequence Numbers"
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-gray-600 mb-3",
            children: "Each message has a strictly incrementing sequence number. Messages with out-of-sequence numbers are rejected."
          }), /*#__PURE__*/_jsx("div", {
            className: "bg-gray-50 rounded p-3",
            children: /*#__PURE__*/_jsx("code", {
              className: "text-xs text-purple-600",
              children: `if (message.sequenceNumber !== session.incomingSequence + 1) {
  throw new Error("Sequence error - possible replay attack");
}`
            })
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "border-l-4 border-purple-600 pl-4",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "Timestamps"
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-gray-600 mb-3",
            children: "Messages older than 5 minutes are rejected. Prevents replay of old messages."
          }), /*#__PURE__*/_jsx("div", {
            className: "bg-gray-50 rounded p-3",
            children: /*#__PURE__*/_jsx("code", {
              className: "text-xs text-purple-600",
              children: `const timeDiff = Math.abs(Date.now() - message.timestamp);
if (timeDiff > 5 * 60 * 1000) {
  throw new Error("Message expired - possible replay");
}`
            })
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "border-l-4 border-green-600 pl-4",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "Nonce Tracking"
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-gray-600 mb-3",
            children: "Each message has a unique random nonce. Duplicate nonces are detected and rejected."
          }), /*#__PURE__*/_jsx("div", {
            className: "bg-gray-50 rounded p-3",
            children: /*#__PURE__*/_jsx("code", {
              className: "text-xs text-purple-600",
              children: `if (sessionNonces.has(message.nonce)) {
  throw new Error("Duplicate nonce - exact replay detected");
}
sessionNonces.add(message.nonce);`
            })
          })]
        })]
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-white rounded-lg shadow-sm border border-gray-200 p-8",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-gray-900 mb-6",
        children: "\u2705 Message Integrity & Authentication"
      }), /*#__PURE__*/_jsx("div", {
        className: "space-y-4",
        children: /*#__PURE__*/_jsxs("div", {
          className: "bg-green-50 rounded-lg p-6 border border-green-200",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-green-900 mb-3",
            children: "AES-GCM Authentication Tag"
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-green-800 mb-3",
            children: "Every encrypted message includes a 128-bit authentication tag (MAC) that:"
          }), /*#__PURE__*/_jsxs("ul", {
            className: "space-y-2 text-sm text-green-800",
            children: [/*#__PURE__*/_jsxs("li", {
              className: "flex gap-2",
              children: [/*#__PURE__*/_jsx(CheckCircle, {
                className: "flex-shrink-0 text-green-600",
                size: 16
              }), /*#__PURE__*/_jsx("span", {
                children: "Verifies message hasn't been tampered with"
              })]
            }), /*#__PURE__*/_jsxs("li", {
              className: "flex gap-2",
              children: [/*#__PURE__*/_jsx(CheckCircle, {
                className: "flex-shrink-0 text-green-600",
                size: 16
              }), /*#__PURE__*/_jsx("span", {
                children: "Confirms message came from holder of session key"
              })]
            }), /*#__PURE__*/_jsxs("li", {
              className: "flex gap-2",
              children: [/*#__PURE__*/_jsx(CheckCircle, {
                className: "flex-shrink-0 text-green-600",
                size: 16
              }), /*#__PURE__*/_jsx("span", {
                children: "Automatically verified during decryption"
              })]
            }), /*#__PURE__*/_jsxs("li", {
              className: "flex gap-2",
              children: [/*#__PURE__*/_jsx(CheckCircle, {
                className: "flex-shrink-0 text-green-600",
                size: 16
              }), /*#__PURE__*/_jsx("span", {
                children: "Decryption fails if tag is invalid"
              })]
            })]
          })]
        })
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-white rounded-lg shadow-sm border border-gray-200 p-8",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-gray-900 mb-6",
        children: "\uD83D\uDD10 Private Key Protection"
      }), /*#__PURE__*/_jsxs("div", {
        className: "grid md:grid-cols-2 gap-6",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "border-l-4 border-red-600 pl-4",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "Storage Security"
          }), /*#__PURE__*/_jsxs("ul", {
            className: "space-y-2 text-sm text-gray-600",
            children: [/*#__PURE__*/_jsx("li", {
              children: "\u2705 Encrypted with PBKDF2-derived key"
            }), /*#__PURE__*/_jsx("li", {
              children: "\u2705 100,000 iterations (OWASP recommendation)"
            }), /*#__PURE__*/_jsx("li", {
              children: "\u2705 Unique salt per user"
            }), /*#__PURE__*/_jsx("li", {
              children: "\u2705 Stored in IndexedDB (origin-isolated)"
            }), /*#__PURE__*/_jsx("li", {
              children: "\u2705 Never transmitted over network"
            })]
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "border-l-4 border-orange-600 pl-4",
          children: [/*#__PURE__*/_jsx("h4", {
            className: "text-gray-900 mb-2",
            children: "Runtime Security"
          }), /*#__PURE__*/_jsxs("ul", {
            className: "space-y-2 text-sm text-gray-600",
            children: [/*#__PURE__*/_jsx("li", {
              children: "\u2705 Only decrypted when needed"
            }), /*#__PURE__*/_jsx("li", {
              children: "\u2705 Kept in CryptoKey format (non-extractable)"
            }), /*#__PURE__*/_jsx("li", {
              children: "\u2705 Minimal time in plaintext form"
            }), /*#__PURE__*/_jsx("li", {
              children: "\u2705 No logging or debugging of key material"
            }), /*#__PURE__*/_jsx("li", {
              children: "\u2705 Cleared from memory after use"
            })]
          })]
        })]
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-white rounded-lg shadow-sm border border-gray-200 p-8",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "text-gray-900 mb-6",
        children: "\u2694\uFE0F Threat Model & Mitigations"
      }), /*#__PURE__*/_jsx("div", {
        className: "space-y-4",
        children: [{
          threat: 'Man-in-the-Middle Attack',
          mitigation: 'Digital signatures on key exchange packets verify sender identity',
          status: 'Protected'
        }, {
          threat: 'Replay Attack',
          mitigation: 'Triple protection: sequence numbers, timestamps, nonce tracking',
          status: 'Protected'
        }, {
          threat: 'Message Tampering',
          mitigation: 'AES-GCM authentication tag verifies integrity',
          status: 'Protected'
        }, {
          threat: 'Private Key Compromise',
          mitigation: 'Forward secrecy via ephemeral keys; password encryption',
          status: 'Mitigated'
        }, {
          threat: 'Passive Eavesdropping',
          mitigation: 'All messages encrypted with AES-256-GCM',
          status: 'Protected'
        }, {
          threat: 'Password Brute Force',
          mitigation: 'PBKDF2 with 100,000 iterations increases cost',
          status: 'Mitigated'
        }].map((item, idx) => /*#__PURE__*/_jsxs("div", {
          className: `flex items-start gap-4 p-4 rounded-lg border-2 ${item.status === 'Protected' ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`,
          children: [/*#__PURE__*/_jsxs("div", {
            className: "flex-1",
            children: [/*#__PURE__*/_jsx("h4", {
              className: "text-gray-900 mb-1",
              children: item.threat
            }), /*#__PURE__*/_jsx("p", {
              className: "text-sm text-gray-600",
              children: item.mitigation
            })]
          }), /*#__PURE__*/_jsx("div", {
            className: `px-3 py-1 rounded-full text-xs ${item.status === 'Protected' ? 'bg-green-600 text-white' : 'bg-yellow-600 text-white'}`,
            children: item.status
          })]
        }, idx))
      })]
    })]
  });
}