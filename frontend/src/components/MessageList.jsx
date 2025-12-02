/**
 * MessageList Component
 * 
 * Displays encrypted/decrypted messages with verification status
 */

import { Lock, Shield, Check, AlertTriangle, File as FileIcon, Download } from 'lucide-react';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function MessageList({
  messages,
  currentUserId,
  onFileClick,
}) {
  const formatTime = timestamp => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  const formatDate = timestamp => {
    const date = new Date(timestamp);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    }
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
    });
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const dateKey = new Date(message.timestamp).toDateString();
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(message);
    return groups;
  }, {});
  return /*#__PURE__*/_jsx("div", {
    className: "flex-1 overflow-y-auto p-6 space-y-6",
    children: messages.length === 0 ? /*#__PURE__*/_jsxs("div", {
      className: "flex flex-col items-center justify-center h-full text-center",
      children: [/*#__PURE__*/_jsx("div", {
        className: "w-20 h-20 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center mb-4",
        children: /*#__PURE__*/_jsx(Lock, {
          className: "text-blue-600",
          size: 32
        })
      }), /*#__PURE__*/_jsx("h3", {
        className: "text-gray-900 mb-2",
        children: "No messages yet"
      }), /*#__PURE__*/_jsx("p", {
        className: "text-sm text-gray-500 max-w-sm",
        children: "Send your first end-to-end encrypted message. All messages are secured with AES-256-GCM."
      })]
    }) : Object.entries(groupedMessages).map(([dateKey, dateMessages]) => /*#__PURE__*/_jsxs("div", {
      children: [/*#__PURE__*/_jsxs("div", {
        className: "flex items-center gap-4 mb-4",
        children: [/*#__PURE__*/_jsx("div", {
          className: "flex-1 h-px bg-gray-200"
        }), /*#__PURE__*/_jsx("span", {
          className: "text-xs text-gray-500 px-3 py-1 bg-gray-100 rounded-full",
          children: formatDate(dateMessages[0].timestamp)
        }), /*#__PURE__*/_jsx("div", {
          className: "flex-1 h-px bg-gray-200"
        })]
      }), /*#__PURE__*/_jsx("div", {
        className: "space-y-4",
        children: dateMessages.map(message => /*#__PURE__*/_jsx("div", {
          className: `flex ${message.isOwn ? 'justify-end' : 'justify-start'}`,
          children: /*#__PURE__*/_jsxs("div", {
            onClick: message.type === 'file' && onFileClick ? () => onFileClick(message) : undefined,
            className: `cursor-${message.type === 'file' && onFileClick ? 'pointer' : 'default'} max-w-2xl px-4 py-3 rounded-2xl ${message.isOwn ? 'bg-blue-600 text-white rounded-br-md' : 'bg-gray-100 text-gray-900 rounded-bl-md'}`,
            children: [message.type === 'file' ? /*#__PURE__*/_jsxs("div", {
              className: "flex items-center gap-3 mb-2",
              children: [/*#__PURE__*/_jsx("div", {
                className: "p-2 bg-blue-100 rounded-lg",
                children: /*#__PURE__*/_jsx(FileIcon, {
                  className: "text-blue-600",
                  size: 20
                })
              }), /*#__PURE__*/_jsxs("div", {
                className: "flex-1 min-w-0",
                children: [/*#__PURE__*/_jsx("p", {
                  className: "text-sm font-medium truncate",
                  title: message.file?.fileName,
                  children: message.file?.fileName || message.content
                }), /*#__PURE__*/_jsxs("p", {
                  className: "text-xs opacity-75",
                  children: [message.file?.fileSize ? `${Math.round(message.file.fileSize / 1024)} KB` : '', message.file?.fileId ? ' • Click to download' : '']
                })]
              })]
            }) : /*#__PURE__*/_jsx("div", {
              className: "mb-2",
              children: /*#__PURE__*/_jsx("p", {
                className: "break-words",
                children: message.content
              })
            }), /*#__PURE__*/_jsxs("div", {
              className: `flex items-center gap-2 text-xs ${message.isOwn ? 'text-blue-100' : 'text-gray-500'}`,
              children: [/*#__PURE__*/_jsx("span", {
                children: formatTime(message.timestamp)
              }), /*#__PURE__*/_jsx("span", {
                children: "\u2022"
              }), /*#__PURE__*/_jsxs("span", {
                className: "font-mono",
                children: ["#", message.sequenceNumber]
              }), message.verified ? /*#__PURE__*/_jsxs("div", {
                className: "flex items-center gap-1",
                children: [/*#__PURE__*/_jsx(Shield, {
                  size: 12
                }), /*#__PURE__*/_jsx(Check, {
                  size: 12
                })]
              }) : /*#__PURE__*/_jsx(AlertTriangle, {
                size: 12,
                className: "text-yellow-500"
              })]
            }), !message.isOwn && /*#__PURE__*/_jsx("div", {
              className: `mt-1 text-xs ${message.verified ? 'text-green-600' : 'text-red-600'}`,
              children: message.verified ? /*#__PURE__*/_jsxs("span", {
                className: "flex items-center gap-1",
                children: [/*#__PURE__*/_jsx(Lock, {
                  size: 10
                }), "Encrypted & Verified"]
              }) : /*#__PURE__*/_jsxs("span", {
                className: "flex items-center gap-1",
                children: [/*#__PURE__*/_jsx(AlertTriangle, {
                  size: 10
                }), "Verification Failed"]
              })
            })]
          })
        }, message.id))
      })]
    }, dateKey))
  });
}