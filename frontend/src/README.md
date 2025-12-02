# 🔐 Secure E2EE Messaging & File-Sharing System

A complete **End-to-End Encrypted (E2EE)** messaging and file-sharing application built with **React.js** and the **Web Crypto API (SubtleCrypto)**. This project implements enterprise-grade cryptography entirely in the browser, with no third-party crypto libraries.

![Built with React](https://img.shields.io/badge/React-18.x-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![Web Crypto API](https://img.shields.io/badge/Web%20Crypto%20API-Native-green)
![Security](https://img.shields.io/badge/Security-E2EE-red)

---

## 🎯 Project Overview

This application demonstrates a **production-ready** implementation of secure messaging with:

- ✅ **ECC P-384** asymmetric encryption for identity keys
- ✅ **AES-256-GCM** authenticated encryption for messages and files
- ✅ **ECDH P-384** for secure key exchange
- ✅ **PBKDF2** (100,000 iterations) for password-based key derivation
- ✅ **Triple-layer replay protection** (sequence numbers, timestamps, nonce tracking)
- ✅ **IndexedDB** for secure local key storage
- ✅ **Perfect forward secrecy** via ephemeral keys

---

## 🏗️ Architecture

### Component Structure

```
/
├── App.tsx                          # Main application orchestrator
├── components/
│   ├── AuthScreen.tsx               # User registration and login
│   ├── ChatInterface.tsx            # Main messaging interface
│   ├── ContactList.tsx              # Contact management
│   ├── MessageList.tsx              # Message display with verification
│   ├── FileUpload.tsx               # Encrypted file sharing
│   ├── KeyManager.tsx               # Key generation and loading
│   ├── Documentation.tsx            # Technical documentation
│   └── DemoViewer.tsx               # Interactive demo landing page
├── services/
│   ├── CryptoService.ts             # Web Crypto API wrapper
│   └── SecureStorage.ts             # IndexedDB encrypted storage
├── hooks/
│   ├── useEncryption.ts             # Message/file encryption hook
│   └── useKeyExchange.ts            # ECDH key exchange hook
├── utils/
│   └── replay-protection.ts         # Anti-replay mechanisms
└── types/
    └── crypto.ts                    # TypeScript type definitions
```

### Cryptographic Stack

| Layer | Algorithm | Purpose |
|-------|-----------|---------|
| **Asymmetric** | ECC P-384 (ECDSA) | Long-term identity keys, digital signatures |
| **Symmetric** | AES-256-GCM | Message and file encryption |
| **Key Exchange** | ECDH P-384 | Session key derivation |
| **Key Derivation** | PBKDF2 SHA-256 | Password → encryption key |
| **Hashing** | SHA-384 | Signature generation |

---

## 🔑 Key Features

### 1. **User Registration & Key Generation**

**Flow:**
1. User creates account with username + password (min 8 chars)
2. System generates **ECC P-384 key pair** using `window.crypto.subtle.generateKey()`
3. Private key exported to JWK format
4. Password → PBKDF2 (100k iterations) → AES-256 key
5. Private key encrypted with derived key using AES-256-GCM
6. Encrypted key + salt + IV stored in **IndexedDB**
7. Public key stored (unencrypted) for sharing

**Security Notes:**
- Password **never stored** in any form
- Private key only exists in plaintext during crypto operations
- Salt is unique per user and stored with encrypted key
- IndexedDB provides origin-isolated storage

### 2. **Message Encryption Workflow**

**Encryption (Sending):**
```typescript
plaintext → Generate IV (96-bit)
         → Generate nonce (128-bit)
         → Increment sequence number
         → AES-256-GCM encrypt with session key
         → { ciphertext, IV, authTag, timestamp, sequenceNumber, nonce }
```

**Decryption (Receiving):**
```typescript
{ encrypted message } → Validate metadata (recipient, fields)
                     → Replay protection (sequence, timestamp, nonce)
                     → AES-256-GCM decrypt
                     → Verify authentication tag (MAC)
                     → Update session state
                     → Return plaintext
```

**Why AES-256-GCM?**
- **Confidentiality**: Message content encrypted
- **Integrity**: Authentication tag prevents tampering
- **Authenticity**: Verifies sender
- **Performance**: Hardware-accelerated

### 3. **ECDH Key Exchange Protocol**

**Initiator (User A):**
1. Fetch User B's public key
2. Generate ephemeral ECDH key pair
3. Derive shared secret: `ECDH(A_ephemeral_private, B_public)`
4. Derive session key: `KDF(shared_secret)` → AES-256
5. Create packet: `{ ephemeralPublicKey, nonce, timestamp, senderId }`
6. Sign packet with A's long-term private key (ECDSA)
7. Send signed packet to B

**Responder (User B):**
1. Receive and verify signature using A's public key
2. Validate timestamp (max 5 minutes old)
3. Derive same shared secret: `ECDH(B_private, A_ephemeral_public)`
4. Derive session key: `KDF(shared_secret)` → AES-256
5. ✅ Session established!

**Security Properties:**
- ✅ Perfect forward secrecy (ephemeral keys)
- ✅ Authentication (digital signatures)
- ✅ Replay protection (nonce + timestamp)
- ✅ No key transmission (derived independently)

### 4. **Encrypted File Sharing**

**Upload (Encryption):**
1. User selects file
2. Generate ephemeral **AES-256 file key** (unique per file)
3. Read file as ArrayBuffer
4. Encrypt file: `AES-GCM(file_key, file_data)` → encrypted_file
5. Encrypt file key: `AES-GCM(session_key, file_key)` → encrypted_key
6. Upload: `{ encrypted_file, encrypted_key, IV, authTag }`

**Download (Decryption):**
1. Download encrypted file + encrypted key
2. Decrypt file key: `AES-GCM.decrypt(session_key, encrypted_key)`
3. Import file key as CryptoKey
4. Decrypt file: `AES-GCM.decrypt(file_key, encrypted_file)`
5. Create Blob and offer download

**Why Ephemeral File Keys?**
- Each file has unique encryption key (isolation)
- Compromising one file key doesn't affect others
- Double encryption (file key + session key)
- Server never has plaintext or keys

### 5. **Replay Attack Protection**

**Triple-Layer Defense:**

1. **Sequence Numbers**
   - Strictly incrementing counter per session
   - Messages with out-of-sequence numbers rejected
   - Prevents reordering and replay

2. **Timestamps**
   - Messages older than 5 minutes rejected
   - Prevents replay of old messages
   - Compared against local clock

3. **Nonce Tracking**
   - Each message has unique random nonce
   - Duplicate nonces detected and rejected
   - Prevents exact message replay

**Implementation:**
```typescript
validateIncomingMessage(message, session) {
  // Check sequence
  if (message.sequenceNumber !== session.incomingSequence + 1) {
    throw new Error("Sequence error - possible replay");
  }
  
  // Check timestamp
  if (Math.abs(now - message.timestamp) > 5_MINUTES) {
    throw new Error("Timestamp expired - possible replay");
  }
  
  // Check nonce
  if (seenNonces.has(message.nonce)) {
    throw new Error("Duplicate nonce - replay detected");
  }
  
  return true;
}
```

---

## 🛡️ Security Mechanisms

### Threat Model

| Threat | Mitigation | Status |
|--------|-----------|--------|
| **Man-in-the-Middle** | Digital signatures verify sender identity | ✅ Protected |
| **Replay Attack** | Sequence numbers + timestamps + nonces | ✅ Protected |
| **Message Tampering** | AES-GCM authentication tag | ✅ Protected |
| **Private Key Compromise** | Forward secrecy + password encryption | ⚠️ Mitigated |
| **Passive Eavesdropping** | AES-256-GCM encryption | ✅ Protected |
| **Password Brute Force** | PBKDF2 100k iterations | ⚠️ Mitigated |

### Best Practices Implemented

- ✅ **No plaintext storage** - All sensitive data encrypted at rest
- ✅ **Unique IVs** - Fresh IV generated for every encryption
- ✅ **Authenticated encryption** - GCM mode provides integrity
- ✅ **Ephemeral keys** - Session keys rotated, file keys unique
- ✅ **Secure random** - Using `crypto.getRandomValues()`
- ✅ **Origin isolation** - IndexedDB provides same-origin policy
- ✅ **No third-party crypto** - Pure Web Crypto API

---

## 🚀 How to Use

### 1. **Launch the Application**
- Click "Launch Interactive Demo" on the landing page
- Or view the complete documentation

### 2. **Register a New User**
- Click "Register" tab
- Enter username and password (min 8 characters)
- System automatically generates and secures your key pair
- Watch the key generation process in real-time

### 3. **Login**
- Click "Login" tab
- Enter your credentials
- System decrypts and loads your private key

### 4. **Start a Secure Chat**
- Select a contact from the sidebar
- System automatically initiates ECDH key exchange
- Wait for "Secure connection established" indicator
- Send encrypted messages!

### 5. **Share Files Securely**
- Click "Select File to Encrypt" in an active chat
- Choose a file from your system
- System encrypts and uploads
- Recipient can decrypt and download

---

## 📊 Technical Implementation Details

### CryptoService (`/services/CryptoService.ts`)

**Core Methods:**

```typescript
// Key Generation
generateUserKeyPair(): Promise<UserKeyPair>
generateECDHKeyPair(): Promise<CryptoKeyPair>

// Key Exchange
deriveSessionKey(privateKey, publicKey): Promise<SessionKey>
createKeyExchangePacket(...): Promise<KeyExchangePacket>
verifyKeyExchangePacket(...): Promise<boolean>

// Encryption/Decryption
encryptMessage(plaintext, sessionKey, ...): Promise<EncryptedMessage>
decryptMessage(encryptedMsg, sessionKey): Promise<string>
encryptFile(file, sessionKey): Promise<FileEncryptionResult>
decryptFile(...): Promise<ArrayBuffer>

// Signing/Verification
sign(data, privateKey): Promise<string>
verify(signature, data, publicKey): Promise<boolean>

// Key Derivation
deriveKeyFromPassword(password, salt, iterations): Promise<CryptoKey>
```

### SecureStorage (`/services/SecureStorage.ts`)

**IndexedDB Schema:**

```typescript
Object Stores:
- keys         { userId, encryptedKey, salt, iv, publicKeyJWK }
- contacts     { id, username, publicKey, lastSeen }
- sessions     { sessionId, participantId, sessionKey, sequences }
- messages     { id, sessionId, encrypted, timestamp, verified }
```

**Key Methods:**

```typescript
storePrivateKey(userId, privateKey, password): Promise<void>
retrievePrivateKey(userId, password): Promise<CryptoKey>
storeContact(contact): Promise<void>
storeSession(session): Promise<void>
storeMessage(message): Promise<void>
```

---

## 🎓 Educational Value

This project serves as a **comprehensive reference** for:

1. **Web Crypto API Usage**
   - Generating cryptographic keys
   - Symmetric and asymmetric encryption
   - Digital signatures
   - Key derivation functions
   - Secure random generation

2. **E2EE Protocol Design**
   - Key exchange protocols (ECDH)
   - Message encryption/decryption flows
   - Session management
   - Forward secrecy implementation

3. **Security Best Practices**
   - Replay attack prevention
   - Message integrity verification
   - Secure key storage
   - Password-based encryption
   - Nonce and IV management

4. **React Architecture**
   - Service layer pattern
   - Custom hooks for crypto operations
   - Type-safe TypeScript implementation
   - IndexedDB integration
   - State management for security

---

## ⚠️ Security Disclaimer

**This is a demonstration project for educational purposes.**

**NOT suitable for:**
- ❌ Collecting Personally Identifiable Information (PII)
- ❌ Processing sensitive healthcare data (HIPAA)
- ❌ Handling financial information (PCI-DSS)
- ❌ Production use without security audit
- ❌ Critical infrastructure applications

**Limitations:**
- No server-side authentication
- Mock contacts/users (no real backend)
- Browser storage can be cleared
- No key backup/recovery mechanism
- No contact verification (trust on first use)

**For production use, you would need:**
- Professional security audit
- Backend server with authentication
- Secure key backup system
- Contact verification (e.g., QR codes, fingerprints)
- Key rotation policies
- Proper key revocation
- Secure session management

---

## 🔬 Technical Specifications

| Component | Technology |
|-----------|-----------|
| **Framework** | React 18.x + TypeScript 5.x |
| **Crypto** | Web Crypto API (SubtleCrypto) |
| **Storage** | IndexedDB |
| **UI** | Tailwind CSS + shadcn/ui |
| **State** | React Hooks |
| **Icons** | Lucide React |

**Browser Compatibility:**
- ✅ Chrome 60+
- ✅ Firefox 57+
- ✅ Safari 11.1+
- ✅ Edge 79+

**Cryptographic Standards:**
- NIST SP 800-56A (ECDH)
- NIST FIPS 186-4 (ECDSA)
- NIST SP 800-38D (AES-GCM)
- RFC 8018 (PBKDF2)

---

## 📚 Documentation

The application includes **comprehensive documentation** accessible via:
- **DemoViewer**: Landing page with architecture overview
- **Documentation Component**: 
  - System Architecture
  - Registration Flow Diagrams
  - Message Encryption Workflows
  - Key Exchange Protocol
  - File Sharing Flows
  - Security Mechanisms

Access documentation by clicking "View Documentation" on the landing page.

---

## 🧪 Code Structure Highlights

### Type Safety
All cryptographic types are strictly defined in `/types/crypto.ts`:
- `UserKeyPair`, `SessionKey`, `EncryptedMessage`
- `KeyExchangePacket`, `ChatSession`, `Contact`
- Full TypeScript coverage for type safety

### Service Layer
Clean separation of concerns:
- **CryptoService**: Pure crypto operations
- **SecureStorage**: Data persistence
- **ReplayProtection**: Security utilities

### React Hooks
Reusable business logic:
- **useEncryption**: Message/file encryption
- **useKeyExchange**: ECDH protocol

### Component Architecture
- Presentational components (UI)
- Container components (logic)
- Proper prop typing
- Clean state management

---

## 🎯 Learning Outcomes

After exploring this project, you will understand:

1. ✅ How to use the Web Crypto API for real-world applications
2. ✅ How E2EE messaging systems work under the hood
3. ✅ How to implement secure key exchange protocols
4. ✅ How to protect against replay attacks
5. ✅ How to securely store cryptographic keys in the browser
6. ✅ How to implement authenticated encryption
7. ✅ How to design security-first React applications
8. ✅ How to handle cryptographic operations asynchronously

---

## 🙏 Acknowledgments

This project implements cryptographic algorithms based on:
- NIST standards and recommendations
- OWASP security best practices
- Signal Protocol design principles
- Web Crypto API specifications

---

## 📄 License

This project is for **educational purposes only**.

---

## 🤝 Contributing

This is a demonstration project. For production implementations, please:
1. Conduct thorough security audits
2. Follow OWASP guidelines
3. Implement proper backend infrastructure
4. Use established protocols (Signal, Matrix)
5. Consult cryptography experts

---

**Built with ❤️ using React, TypeScript, and the Web Crypto API**

For questions about the implementation, refer to the inline documentation in the source code.
