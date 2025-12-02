/**
 * DemoViewer Component
 * 
 * Interactive demo showing the E2EE system workflows with visual feedback
 */

import { useState } from 'react';
import { Play, Book, Check, Lock, Key, Shield } from 'lucide-react';
import { Button } from './ui/button';
import { Documentation } from './Documentation';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function DemoViewer({
  onStartDemo
}) {
  const [showDocs, setShowDocs] = useState(false);
  if (showDocs) {
    return /*#__PURE__*/_jsx(Documentation, {});
  }
  return /*#__PURE__*/_jsx("div", {
    className: "min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-8",
    children: /*#__PURE__*/_jsxs("div", {
      className: "max-w-5xl w-full",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "text-center mb-12",
        children: [/*#__PURE__*/_jsx("div", {
          className: "inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl mb-6 shadow-2xl",
          children: /*#__PURE__*/_jsx(Shield, {
            className: "text-white",
            size: 48
          })
        }), /*#__PURE__*/_jsx("h1", {
          className: "text-gray-900 mb-4",
          children: "Secure E2EE Messaging System"
        }), /*#__PURE__*/_jsx("p", {
          className: "text-gray-600 max-w-2xl mx-auto mb-2",
          children: "A complete end-to-end encrypted messaging and file-sharing application built with React.js and the Web Crypto API."
        }), /*#__PURE__*/_jsx("p", {
          className: "text-sm text-gray-500",
          children: "No third-party crypto libraries \u2022 Pure Web Crypto API (SubtleCrypto)"
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "grid md:grid-cols-3 gap-6 mb-12",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "bg-white rounded-2xl p-6 shadow-lg border border-gray-100",
          children: [/*#__PURE__*/_jsx("div", {
            className: "w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4",
            children: /*#__PURE__*/_jsx(Key, {
              className: "text-blue-600",
              size: 24
            })
          }), /*#__PURE__*/_jsx("h3", {
            className: "text-gray-900 mb-2",
            children: "ECC P-384 Keys"
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-gray-600",
            children: "Long-term identity keys using Elliptic Curve Cryptography with P-384 curve. Stronger security with smaller key sizes."
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "bg-white rounded-2xl p-6 shadow-lg border border-gray-100",
          children: [/*#__PURE__*/_jsx("div", {
            className: "w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4",
            children: /*#__PURE__*/_jsx(Lock, {
              className: "text-purple-600",
              size: 24
            })
          }), /*#__PURE__*/_jsx("h3", {
            className: "text-gray-900 mb-2",
            children: "AES-256-GCM"
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-gray-600",
            children: "Authenticated encryption for all messages and files. Provides confidentiality, integrity, and authenticity."
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "bg-white rounded-2xl p-6 shadow-lg border border-gray-100",
          children: [/*#__PURE__*/_jsx("div", {
            className: "w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4",
            children: /*#__PURE__*/_jsx(Shield, {
              className: "text-green-600",
              size: 24
            })
          }), /*#__PURE__*/_jsx("h3", {
            className: "text-gray-900 mb-2",
            children: "Replay Protection"
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-gray-600",
            children: "Triple-layer defense: sequence numbers, timestamps, and nonce tracking prevent replay attacks."
          })]
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "bg-white rounded-2xl p-8 shadow-lg border border-gray-100 mb-8",
        children: [/*#__PURE__*/_jsx("h2", {
          className: "text-gray-900 mb-6",
          children: "System Architecture"
        }), /*#__PURE__*/_jsx("div", {
          className: "space-y-4",
          children: [{
            title: '🔐 Secure Key Storage',
            desc: 'Private keys encrypted with PBKDF2 (100k iterations) and stored in IndexedDB'
          }, {
            title: '🤝 ECDH Key Exchange',
            desc: 'Ephemeral Diffie-Hellman protocol establishes shared session keys'
          }, {
            title: '💬 Message Encryption',
            desc: 'All messages encrypted with AES-256-GCM before transmission'
          }, {
            title: '📁 File Sharing',
            desc: 'Files encrypted with ephemeral keys, double-encrypted for transmission'
          }, {
            title: '🛡️ Security Layers',
            desc: 'Multiple defense mechanisms against replay, tampering, and MITM attacks'
          }].map((item, idx) => /*#__PURE__*/_jsxs("div", {
            className: "flex items-start gap-4 p-4 bg-gray-50 rounded-lg",
            children: [/*#__PURE__*/_jsx("div", {
              className: "flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center text-sm",
              children: idx + 1
            }), /*#__PURE__*/_jsxs("div", {
              className: "flex-1",
              children: [/*#__PURE__*/_jsx("h4", {
                className: "text-gray-900 mb-1",
                children: item.title
              }), /*#__PURE__*/_jsx("p", {
                className: "text-sm text-gray-600",
                children: item.desc
              })]
            })]
          }, idx))
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "flex flex-col sm:flex-row gap-4 justify-center",
        children: [/*#__PURE__*/_jsxs(Button, {
          onClick: onStartDemo,
          size: "lg",
          className: "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700",
          children: [/*#__PURE__*/_jsx(Play, {
            size: 20,
            className: "mr-2"
          }), "Launch Interactive Demo"]
        }), /*#__PURE__*/_jsxs(Button, {
          onClick: () => setShowDocs(true),
          size: "lg",
          variant: "outline",
          children: [/*#__PURE__*/_jsx(Book, {
            size: 20,
            className: "mr-2"
          }), "View Documentation"]
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "mt-12 bg-gradient-to-r from-blue-900 to-purple-900 rounded-2xl p-8 text-white shadow-2xl",
        children: [/*#__PURE__*/_jsx("h3", {
          className: "text-white mb-6",
          children: "\uD83D\uDD2C Technical Specifications"
        }), /*#__PURE__*/_jsxs("div", {
          className: "grid sm:grid-cols-2 gap-6",
          children: [/*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx("h4", {
              className: "text-blue-200 mb-3",
              children: "Cryptographic Algorithms"
            }), /*#__PURE__*/_jsxs("ul", {
              className: "space-y-2 text-sm text-blue-100",
              children: [/*#__PURE__*/_jsxs("li", {
                className: "flex items-center gap-2",
                children: [/*#__PURE__*/_jsx(Check, {
                  size: 16,
                  className: "text-green-400"
                }), /*#__PURE__*/_jsx("span", {
                  children: "ECDSA P-384 (signing)"
                })]
              }), /*#__PURE__*/_jsxs("li", {
                className: "flex items-center gap-2",
                children: [/*#__PURE__*/_jsx(Check, {
                  size: 16,
                  className: "text-green-400"
                }), /*#__PURE__*/_jsx("span", {
                  children: "ECDH P-384 (key exchange)"
                })]
              }), /*#__PURE__*/_jsxs("li", {
                className: "flex items-center gap-2",
                children: [/*#__PURE__*/_jsx(Check, {
                  size: 16,
                  className: "text-green-400"
                }), /*#__PURE__*/_jsx("span", {
                  children: "AES-256-GCM (encryption)"
                })]
              }), /*#__PURE__*/_jsxs("li", {
                className: "flex items-center gap-2",
                children: [/*#__PURE__*/_jsx(Check, {
                  size: 16,
                  className: "text-green-400"
                }), /*#__PURE__*/_jsx("span", {
                  children: "PBKDF2 SHA-256 (key derivation)"
                })]
              })]
            })]
          }), /*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx("h4", {
              className: "text-purple-200 mb-3",
              children: "Security Features"
            }), /*#__PURE__*/_jsxs("ul", {
              className: "space-y-2 text-sm text-purple-100",
              children: [/*#__PURE__*/_jsxs("li", {
                className: "flex items-center gap-2",
                children: [/*#__PURE__*/_jsx(Check, {
                  size: 16,
                  className: "text-green-400"
                }), /*#__PURE__*/_jsx("span", {
                  children: "Perfect forward secrecy"
                })]
              }), /*#__PURE__*/_jsxs("li", {
                className: "flex items-center gap-2",
                children: [/*#__PURE__*/_jsx(Check, {
                  size: 16,
                  className: "text-green-400"
                }), /*#__PURE__*/_jsx("span", {
                  children: "Replay attack protection"
                })]
              }), /*#__PURE__*/_jsxs("li", {
                className: "flex items-center gap-2",
                children: [/*#__PURE__*/_jsx(Check, {
                  size: 16,
                  className: "text-green-400"
                }), /*#__PURE__*/_jsx("span", {
                  children: "Message integrity verification"
                })]
              }), /*#__PURE__*/_jsxs("li", {
                className: "flex items-center gap-2",
                children: [/*#__PURE__*/_jsx(Check, {
                  size: 16,
                  className: "text-green-400"
                }), /*#__PURE__*/_jsx("span", {
                  children: "Authenticated encryption"
                })]
              })]
            })]
          })]
        })]
      }), /*#__PURE__*/_jsx("div", {
        className: "mt-8 text-center",
        children: /*#__PURE__*/_jsx("p", {
          className: "text-sm text-gray-500",
          children: "Built with React \u2022 TypeScript \u2022 Web Crypto API \u2022 IndexedDB"
        })
      })]
    })
  });
}