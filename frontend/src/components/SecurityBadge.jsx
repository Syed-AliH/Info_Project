/**
 * SecurityBadge Component
 * 
 * Visual indicator of current security status and active protections
 */

import { Shield, Lock, Key, Check, AlertCircle } from 'lucide-react';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
export function SecurityBadge({
  session,
  className = ''
}) {
  const isSecure = session?.keyExchangeStatus === 'COMPLETE' && session.sessionKey;
  return /*#__PURE__*/_jsxs("div", {
    className: `inline-flex items-center gap-3 ${className}`,
    children: [/*#__PURE__*/_jsx("div", {
      className: `flex items-center gap-2 px-4 py-2 rounded-lg ${isSecure ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`,
      children: isSecure ? /*#__PURE__*/_jsxs(_Fragment, {
        children: [/*#__PURE__*/_jsx(Shield, {
          className: "text-green-600",
          size: 18
        }), /*#__PURE__*/_jsxs("div", {
          className: "text-sm",
          children: [/*#__PURE__*/_jsx("div", {
            className: "text-green-900",
            children: "Secure Connection"
          }), /*#__PURE__*/_jsx("div", {
            className: "text-green-600 text-xs",
            children: "E2EE Active"
          })]
        })]
      }) : /*#__PURE__*/_jsxs(_Fragment, {
        children: [/*#__PURE__*/_jsx(AlertCircle, {
          className: "text-gray-400",
          size: 18
        }), /*#__PURE__*/_jsxs("div", {
          className: "text-sm",
          children: [/*#__PURE__*/_jsx("div", {
            className: "text-gray-600",
            children: "Not Connected"
          }), /*#__PURE__*/_jsx("div", {
            className: "text-gray-400 text-xs",
            children: "Select a contact"
          })]
        })]
      })
    }), isSecure && /*#__PURE__*/_jsxs("div", {
      className: "flex gap-2",
      children: [/*#__PURE__*/_jsx(SecurityFeature, {
        icon: Key,
        label: "ECC P-384",
        tooltip: "Elliptic Curve Cryptography with NIST P-384 curve",
        active: true
      }), /*#__PURE__*/_jsx(SecurityFeature, {
        icon: Lock,
        label: "AES-256-GCM",
        tooltip: "Authenticated encryption with 256-bit keys",
        active: true
      }), /*#__PURE__*/_jsx(SecurityFeature, {
        icon: Shield,
        label: "Replay Protection",
        tooltip: "Triple-layer defense against replay attacks",
        active: true
      })]
    })]
  });
}
function SecurityFeature({
  icon: Icon,
  label,
  tooltip,
  active
}) {
  return /*#__PURE__*/_jsxs("div", {
    className: `group relative flex items-center gap-1 px-3 py-2 rounded-lg border cursor-help ${active ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-gray-50 border-gray-200 text-gray-400'}`,
    title: tooltip,
    children: [/*#__PURE__*/_jsx(Icon, {
      size: 14
    }), /*#__PURE__*/_jsx("span", {
      className: "text-xs",
      children: label
    }), active && /*#__PURE__*/_jsx(Check, {
      size: 12,
      className: "text-green-600"
    }), /*#__PURE__*/_jsxs("div", {
      className: "absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10",
      children: [tooltip, /*#__PURE__*/_jsx("div", {
        className: "absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"
      })]
    })]
  });
}

/**
 * Compact Security Badge for smaller spaces
 */
export function CompactSecurityBadge({
  session
}) {
  const isSecure = session?.keyExchangeStatus === 'COMPLETE';
  return /*#__PURE__*/_jsx("div", {
    className: `inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs ${isSecure ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`,
    children: isSecure ? /*#__PURE__*/_jsxs(_Fragment, {
      children: [/*#__PURE__*/_jsx(Lock, {
        size: 12
      }), /*#__PURE__*/_jsx("span", {
        children: "End-to-End Encrypted"
      })]
    }) : /*#__PURE__*/_jsxs(_Fragment, {
      children: [/*#__PURE__*/_jsx(AlertCircle, {
        size: 12
      }), /*#__PURE__*/_jsx("span", {
        children: "Not Encrypted"
      })]
    })
  });
}