/**
 * Main Application Component
 * 
 * Orchestrates the entire E2EE messaging system:
 * 1. Authentication (Registration/Login)
 * 2. Key Generation/Loading
 * 3. Secure Storage Initialization
 * 4. Chat Interface
 */

import { useState, useEffect } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { KeyManager } from './components/KeyManager';
import { ChatInterface } from './components/ChatInterface';
import { DemoViewer } from './components/DemoViewer';
import { secureStorage } from './services/SecureStorage';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function App() {
  const [appState, setAppState] = useState('demo');
  const [userId, setUserId] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  const [keyPair, setKeyPair] = useState(null);

  // Initialize secure storage on mount
  useEffect(() => {
    initializeStorage();
  }, []);
  const initializeStorage = async () => {
    try {
      await secureStorage.init();
      console.log('✅ Secure storage initialized');
    } catch (error) {
      console.error('Failed to initialize storage:', error);
    }
  };

  /**
   * Handle successful authentication
   * Triggers key generation (registration) or key loading (login)
   */
  const handleAuthenticated = (uid, uname, pwd, isNew) => {
    setUserId(uid);
    setUsername(uname);
    setPassword(pwd);
    setIsNewUser(isNew);
    setAppState('key-management');
  };

  /**
   * Handle key generation completion (registration)
   */
  const handleKeyGenerated = generatedKeyPair => {
    console.log('✅ Key pair generated and stored');
    setKeyPair(generatedKeyPair);
    setAppState('chat');
  };

  /**
   * Handle key loading completion (login)
   */
  const handleKeyLoaded = async (privateKey, publicKeyJWK) => {
    console.log('✅ Keys loaded successfully');

    // Reconstruct UserKeyPair object
    const loadedKeyPair = {
      privateKey,
      publicKey: await window.crypto.subtle.importKey('jwk', publicKeyJWK, {
        name: 'ECDSA',
        namedCurve: 'P-384'
      }, true, ['verify']),
      publicKeyJWK,
      createdAt: Date.now() // Would be loaded from storage in real app
    };
    setKeyPair(loadedKeyPair);
    setAppState('chat');
  };

  /**
   * Handle logout
   */
  const handleLogout = () => {
    setAppState('demo');
    setUserId('');
    setUsername('');
    setPassword('');
    setKeyPair(null);
    setIsNewUser(false);
  };

  /**
   * Handle starting demo
   */
  const handleStartDemo = () => {
    setAppState('auth');
  };
  return /*#__PURE__*/_jsxs("div", {
    className: "min-h-screen overflow-x-hidden flex flex-col",
    children: [appState === 'demo' && /*#__PURE__*/_jsx(DemoViewer, {
      onStartDemo: handleStartDemo
    }), appState === 'auth' && /*#__PURE__*/_jsx(AuthScreen, {
      onAuthenticated: handleAuthenticated
    }), appState === 'key-management' && /*#__PURE__*/_jsx(KeyManager, {
      userId: userId,
      password: password,
      onKeyGenerated: handleKeyGenerated,
      onKeyLoaded: handleKeyLoaded,
      mode: isNewUser ? 'generate' : 'load'
    }), appState === 'chat' && keyPair && /*#__PURE__*/_jsx(ChatInterface, {
      userId: userId,
      username: username,
      keyPair: keyPair,
      onLogout: handleLogout
    })]
  });
}