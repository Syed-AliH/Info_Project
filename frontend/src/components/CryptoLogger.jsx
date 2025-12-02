/**
 * CryptoLogger Component
 * 
 * Visual console that displays cryptographic operations in real-time
 * for educational purposes
 */

import { useState, useEffect } from 'react';
import { Terminal, X, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from './ui/button';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function CryptoLogger() {
  const [logs, setLogs] = useState([]);
  const [isExpanded, setIsExpanded] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  useEffect(() => {
    // Intercept console.log for crypto operations
    const originalLog = console.log;
    console.log = (...args) => {
      originalLog(...args);

      // Check if this is a crypto-related log
      const message = args.join(' ');
      if (message.includes('🔑') || message.includes('🔒') || message.includes('✅') || message.includes('🚨')) {
        addLog('info', 'Crypto Operation', message);
      }
    };
    return () => {
      console.log = originalLog;
    };
  }, []);
  const addLog = (type, operation, details) => {
    const newLog = {
      id: `log_${Date.now()}_${Math.random()}`,
      timestamp: Date.now(),
      type,
      operation,
      details
    };
    setLogs(prev => [...prev.slice(-50), newLog]); // Keep last 50 logs
  };
  const clearLogs = () => {
    setLogs([]);
  };
  const formatTime = timestamp => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };
  const getTypeColor = type => {
    switch (type) {
      case 'success':
        return 'text-green-600 bg-green-50';
      case 'warning':
        return 'text-yellow-600 bg-yellow-50';
      case 'error':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-blue-600 bg-blue-50';
    }
  };
  if (isMinimized) {
    return /*#__PURE__*/_jsx("div", {
      className: "fixed bottom-4 right-4 z-50",
      children: /*#__PURE__*/_jsxs(Button, {
        onClick: () => setIsMinimized(false),
        className: "bg-gray-900 hover:bg-gray-800 text-white shadow-2xl",
        children: [/*#__PURE__*/_jsx(Terminal, {
          size: 18,
          className: "mr-2"
        }), "Crypto Logger (", logs.length, ")"]
      })
    });
  }
  return /*#__PURE__*/_jsxs("div", {
    className: "fixed bottom-4 right-4 z-50 w-96 bg-gray-900 rounded-lg shadow-2xl border border-gray-700 overflow-hidden",
    children: [/*#__PURE__*/_jsxs("div", {
      className: "flex items-center justify-between px-4 py-3 bg-gray-800 border-b border-gray-700",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "flex items-center gap-2",
        children: [/*#__PURE__*/_jsx(Terminal, {
          className: "text-green-400",
          size: 18
        }), /*#__PURE__*/_jsx("span", {
          className: "text-sm text-white",
          children: "Crypto Logger"
        }), /*#__PURE__*/_jsxs("span", {
          className: "text-xs text-gray-400",
          children: ["(", logs.length, " operations)"]
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "flex items-center gap-2",
        children: [/*#__PURE__*/_jsx("button", {
          onClick: () => setIsExpanded(!isExpanded),
          className: "text-gray-400 hover:text-white",
          children: isExpanded ? /*#__PURE__*/_jsx(ChevronDown, {
            size: 18
          }) : /*#__PURE__*/_jsx(ChevronUp, {
            size: 18
          })
        }), /*#__PURE__*/_jsx("button", {
          onClick: clearLogs,
          className: "text-gray-400 hover:text-white text-xs",
          children: "Clear"
        }), /*#__PURE__*/_jsx("button", {
          onClick: () => setIsMinimized(true),
          className: "text-gray-400 hover:text-white",
          children: /*#__PURE__*/_jsx(X, {
            size: 18
          })
        })]
      })]
    }), isExpanded && /*#__PURE__*/_jsx("div", {
      className: "max-h-96 overflow-y-auto p-4 space-y-2 font-mono text-xs",
      children: logs.length === 0 ? /*#__PURE__*/_jsx("div", {
        className: "text-gray-500 text-center py-8",
        children: "No crypto operations yet..."
      }) : logs.map(log => /*#__PURE__*/_jsxs("div", {
        className: `p-2 rounded border ${getTypeColor(log.type)}`,
        children: [/*#__PURE__*/_jsxs("div", {
          className: "flex items-center justify-between mb-1",
          children: [/*#__PURE__*/_jsx("span", {
            className: "font-semibold",
            children: log.operation
          }), /*#__PURE__*/_jsx("span", {
            className: "text-xs opacity-75",
            children: formatTime(log.timestamp)
          })]
        }), /*#__PURE__*/_jsx("div", {
          className: "text-xs opacity-90 break-words",
          children: log.details
        })]
      }, log.id))
    }), /*#__PURE__*/_jsx("div", {
      className: "px-4 py-2 bg-gray-800 border-t border-gray-700",
      children: /*#__PURE__*/_jsx("p", {
        className: "text-xs text-gray-400",
        children: "Real-time cryptographic operations monitoring"
      })
    })]
  });
}