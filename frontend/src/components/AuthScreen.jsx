/**
 * AuthScreen Component
 * 
 * Handles user authentication (Registration and Login)
 * Triggers key generation upon successful registration
 */

import { useState } from 'react';
import { Shield, Lock, User, AlertCircle, Info } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { registerUser, loginUser, verifyTwoFactorCode } from '../services/ApiClient';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function AuthScreen({
  onAuthenticated
}) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorStep, setTwoFactorStep] = useState(false);
  const [twoFactorHint, setTwoFactorHint] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!username) {
      setError('Please enter a username');
      return;
    }

    if (mode === 'register') {
      if (!password) {
        setError('Please enter a password');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
    } else if (mode === 'login') {
      if (!twoFactorStep) {
        // Step 1: need username + password
        if (!password) {
          setError('Please enter your password');
          return;
        }
      } else {
        // Step 2: need username + 2FA code
        if (!twoFactorCode.trim()) {
          setError('Please enter the 2FA code');
          return;
        }
      }
    }

    try {
      setIsSubmitting(true);

      if (mode === 'register') {
        // Registration: create account only. User must login afterwards.
        const data = await registerUser({ username, password, publicKey: null });

        // Mark this username as needing initial key generation on first login
        localStorage.setItem(`needs_key_gen_${username}`, '1');

        // Switch to login mode and reset sensitive fields
        setMode('login');
        setPassword('');
        setConfirmPassword('');
        setTwoFactorCode('');
        setTwoFactorStep(false);
        setTwoFactorHint('');
        setError('');
        alert(data.message || 'Registration successful. Please log in.');
      } else if (!twoFactorStep) {
        // Step 1: username + password -> backend issues 2FA code
        const data = await loginUser({ username, password });
        if (data.twoFactorRequired) {
          setTwoFactorStep(true);
          setTwoFactorHint(data.twoFactorCode || '');
          setError('');
        } else if (data.token) {
          // Fallback: in case 2FA disabled
          localStorage.setItem('auth_token', data.token);
          const needsKeyGen = localStorage.getItem(`needs_key_gen_${data.username}`) === '1';
          if (needsKeyGen) {
            localStorage.removeItem(`needs_key_gen_${data.username}`);
          }
          onAuthenticated(data._id, data.username, password, needsKeyGen);
        }
      } else {
        // Step 2: verify 2FA code
        if (!twoFactorCode.trim()) {
          setError('Please enter the 2FA code');
          return;
        }
        const data = await verifyTwoFactorCode({ username, code: twoFactorCode.trim() });
        localStorage.setItem('auth_token', data.token);
        const needsKeyGen = localStorage.getItem(`needs_key_gen_${data.username}`) === '1';
        if (needsKeyGen) {
          localStorage.removeItem(`needs_key_gen_${data.username}`);
        }
        onAuthenticated(data._id, data.username, password, needsKeyGen);
      }
    } catch (err) {
      console.error('Auth failed:', err);
      // Extract error message from axios error response
      let errorMessage = mode === 'register' ? 'Registration failed' : 'Login failed';
      
      if (err?.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err?.message) {
        errorMessage = err.message;
      } else if (err?.request) {
        errorMessage = 'Cannot connect to server. Please check if the backend is running.';
      }
      
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };
  return /*#__PURE__*/_jsx("div", {
    className: "min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4",
    children: /*#__PURE__*/_jsx(Card, {
      className: "w-full max-w-md",
      children: /*#__PURE__*/_jsxs("div", {
        className: "p-8",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "text-center mb-8",
          children: [/*#__PURE__*/_jsx("div", {
            className: "inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl mb-4",
            children: /*#__PURE__*/_jsx(Shield, {
              className: "text-white",
              size: 32
            })
          }), /*#__PURE__*/_jsx("h1", {
            className: "text-gray-900 mb-2",
            children: "Secure E2EE Messenger"
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-gray-600",
            children: "End-to-end encrypted messaging with Web Crypto API"
          })]
          }), /*#__PURE__*/_jsxs("div", {
          className: "flex gap-2 mb-6 bg-gray-100 p-1 rounded-lg",
          children: [/*#__PURE__*/_jsx("button", {
            onClick: () => {
              setMode('login');
              setTwoFactorStep(false);
              setTwoFactorCode('');
              setTwoFactorHint('');
              setError('');
            },
            className: `flex-1 py-2 px-4 rounded-md transition-colors ${mode === 'login' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`,
            children: "Login"
          }), /*#__PURE__*/_jsx("button", {
            onClick: () => {
              setMode('register');
              setTwoFactorStep(false);
              setTwoFactorCode('');
              setTwoFactorHint('');
              setError('');
            },
            className: `flex-1 py-2 px-4 rounded-md transition-colors ${mode === 'register' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`,
            children: "Register"
          })]
        }), /*#__PURE__*/_jsxs("form", {
          onSubmit: handleSubmit,
          className: "space-y-4",
          children: [/*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx(Label, {
              htmlFor: "username",
              children: "Username"
            }), /*#__PURE__*/_jsxs("div", {
              className: "relative mt-1",
              children: [/*#__PURE__*/_jsx(User, {
                className: "absolute left-3 top-1/2 -translate-y-1/2 text-gray-400",
                size: 18
              }), /*#__PURE__*/_jsx(Input, {
                id: "username",
                type: "text",
                placeholder: "Enter username",
                value: username,
                onChange: e => setUsername(e.target.value),
                className: "pl-10"
              })]
            })]
          }), /*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx(Label, {
              htmlFor: "password",
              children: "Password"
            }), /*#__PURE__*/_jsxs("div", {
              className: "relative mt-1",
              children: [/*#__PURE__*/_jsx(Lock, {
                className: "absolute left-3 top-1/2 -translate-y-1/2 text-gray-400",
                size: 18
              }), /*#__PURE__*/_jsx(Input, {
                id: "password",
                type: "password",
                placeholder: "Enter password",
                value: password,
                onChange: e => setPassword(e.target.value),
                className: "pl-10"
              })]
            }), mode === 'register' && /*#__PURE__*/_jsx("p", {
              className: "text-xs text-gray-500 mt-1",
              children: "Minimum 8 characters. Used to encrypt your private key."
            })]
          }), mode === 'login' && twoFactorStep && /*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx(Label, {
              htmlFor: "twoFactor",
              children: "Two-Factor Code"
            }), /*#__PURE__*/_jsxs("div", {
              className: "relative mt-1",
              children: [/*#__PURE__*/_jsx(Lock, {
                className: "absolute left-3 top-1/2 -translate-y-1/2 text-gray-400",
                size: 18
              }), /*#__PURE__*/_jsx(Input, {
                id: "twoFactor",
                type: "text",
                placeholder: "Enter 6-digit code",
                value: twoFactorCode,
                onChange: e => setTwoFactorCode(e.target.value),
                className: "pl-10"
              })]
            }), twoFactorHint && /*#__PURE__*/_jsx("p", {
              className: "text-xs text-gray-500 mt-1",
              children: `Demo code: ${twoFactorHint}`
            })]
          }), mode === 'register' && /*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx(Label, {
              htmlFor: "confirmPassword",
              children: "Confirm Password"
            }), /*#__PURE__*/_jsxs("div", {
              className: "relative mt-1",
              children: [/*#__PURE__*/_jsx(Lock, {
                className: "absolute left-3 top-1/2 -translate-y-1/2 text-gray-400",
                size: 18
              }), /*#__PURE__*/_jsx(Input, {
                id: "confirmPassword",
                type: "password",
                placeholder: "Confirm password",
                value: confirmPassword,
                onChange: e => setConfirmPassword(e.target.value),
                className: "pl-10"
              })]
            })]
          }), error && /*#__PURE__*/_jsxs("div", {
            className: "bg-red-50 border border-red-200 rounded-lg p-3 flex gap-2",
            children: [/*#__PURE__*/_jsx(AlertCircle, {
              className: "text-red-600 flex-shrink-0",
              size: 18
            }), /*#__PURE__*/_jsx("p", {
              className: "text-sm text-red-800",
              children: error
            })]
          }), /*#__PURE__*/_jsx(Button, {
            type: "submit",
            className: "w-full",
            disabled: isSubmitting,
            children: isSubmitting
              ? (mode === 'login' ? 'Logging in...' : 'Creating account...')
              : (mode === 'login' ? 'Login' : 'Create Account')
          })]
        }), mode === 'register' && /*#__PURE__*/_jsx("div", {
          className: "mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4",
          children: /*#__PURE__*/_jsxs("div", {
            className: "flex gap-2",
            children: [/*#__PURE__*/_jsx(Info, {
              className: "text-blue-600 flex-shrink-0",
              size: 18
            }), /*#__PURE__*/_jsxs("div", {
              className: "text-sm text-blue-800",
              children: [/*#__PURE__*/_jsx("p", {
                className: "mb-2",
                children: /*#__PURE__*/_jsx("strong", {
                  children: "What happens when you register:"
                })
              }), /*#__PURE__*/_jsxs("ol", {
                className: "list-decimal list-inside space-y-1 text-xs",
                children: [/*#__PURE__*/_jsx("li", {
                  children: "ECC P-384 key pair generated locally"
                }), /*#__PURE__*/_jsx("li", {
                  children: "Private key encrypted with your password (PBKDF2 + AES-256-GCM)"
                }), /*#__PURE__*/_jsx("li", {
                  children: "Encrypted key stored in IndexedDB"
                }), /*#__PURE__*/_jsx("li", {
                  children: "Public key shared with contacts"
                })]
              })]
            })]
          })
        }), /*#__PURE__*/_jsx("div", {
          className: "mt-6 pt-6 border-t border-gray-200",
          children: /*#__PURE__*/_jsxs("p", {
            className: "text-xs text-gray-500 text-center",
            children: ["\uD83D\uDD12 Secured with ECC P-384, AES-256-GCM, ECDH, and PBKDF2", /*#__PURE__*/_jsx("br", {}), /*#__PURE__*/_jsx("span", {
              className: "text-gray-400",
              children: "All cryptography powered by Web Crypto API"
            })]
          })
        })]
      })
    })
  });
}