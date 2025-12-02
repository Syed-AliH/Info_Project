# Secure End-to-End Encrypted Messaging System

A secure messaging and file-sharing application implementing end-to-end encryption (E2EE) using hybrid cryptography. Messages and files are encrypted client-side before transmission, ensuring that the server cannot decrypt or view any user content.

## Features

- End-to-end encrypted text messaging using AES-256-GCM
- Encrypted file sharing with client-side encryption
- Custom key exchange protocol using ECDH with SHA-256 key derivation
- Digital signatures (ECDSA) for message authenticity and MITM attack prevention
- Replay attack protection using sequence numbers, timestamps, and nonces
- Two-factor authentication (2FA) for enhanced security
- Real-time messaging via WebSocket (Socket.io)
- Secure key storage using IndexedDB with PBKDF2 encryption
- Comprehensive security logging and auditing

## Technology Stack

### Frontend
- React.js 18.3.1
- Vite 6.3.5
- Web Crypto API (SubtleCrypto) for cryptographic operations
- IndexedDB for secure key storage
- Socket.io Client for real-time communication
- Axios for HTTP requests
- Tailwind CSS for styling

### Backend
- Node.js with Express 4.18.2
- MongoDB with Mongoose 8.0.0
- Socket.io 4.7.2 for WebSocket server
- bcrypt 5.1.1 for password hashing
- JSON Web Tokens (JWT) for authentication
- Winston 3.11.0 for logging
- Helmet 7.1.0 for security headers

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn package manager
- Git (for cloning the repository)

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Project
```

### 2. Backend Setup

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory with the following variables:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/e2ee-messenger
JWT_SECRET=your-secret-key-here-change-in-production
CLIENT_URL=http://localhost:3000

# Optional: For HTTPS (production)
SSL_KEY_PATH=./certs/key.pem
SSL_CERT_PATH=./certs/cert.pem
```

Replace `your-secret-key-here-change-in-production` with a strong random secret key.

### 3. Frontend Setup

Navigate to the frontend directory and install dependencies:

```bash
cd ../frontend
npm install
```

Create a `.env` file in the `frontend` directory (optional, defaults are provided):

```
VITE_API_BASE_URL=http://localhost:5000/api
```

## Running the Application

### 1. Start MongoDB

Ensure MongoDB is running on your system. On Windows:

```bash
# If MongoDB is installed as a service, it should start automatically
# Otherwise, start it manually:
mongod
```

On macOS with Homebrew:

```bash
brew services start mongodb-community
```

On Linux:

```bash
sudo systemctl start mongod
```

### 2. Start the Backend Server

In the `backend` directory:

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

The backend server will start on `http://localhost:5000` (or the port specified in your `.env` file).

### 3. Start the Frontend Development Server

In the `frontend` directory:

```bash
npm run dev
```

The frontend will start on `http://localhost:3000` and should automatically open in your browser.

## Project Structure

```
Project/
├── backend/
│   ├── src/
│   │   ├── app.js                 # Express app configuration
│   │   ├── server.js              # HTTP/HTTPS server setup
│   │   ├── config/
│   │   │   └── index.js           # Database configuration
│   │   ├── controllers/
│   │   │   ├── authController.js  # Authentication logic
│   │   │   ├── chatController.js  # Message handling
│   │   │   └── fileController.js # File upload/download
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js  # JWT authentication
│   │   │   └── loggingMiddleware.js # Request logging
│   │   ├── models/
│   │   │   ├── User.js            # User schema
│   │   │   ├── Message.js        # Message schema
│   │   │   └── FileMetaData.js   # File metadata schema
│   │   ├── routes/
│   │   │   ├── authRoutes.js     # Authentication routes
│   │   │   ├── chatRoutes.js     # Chat routes
│   │   │   └── fileRoutes.js    # File routes
│   │   └── services/
│   │       ├── authService.js    # Password hashing utilities
│   │       ├── logService.js    # Security logging
│   │       └── socketService.js  # Socket.io setup
│   ├── logs/
│   │   └── security.log          # Security event logs
│   ├── encrypted/                # Encrypted file storage
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx               # Main application component
│   │   ├── main.jsx              # Application entry point
│   │   ├── components/
│   │   │   ├── AuthScreen.jsx    # Login/Registration
│   │   │   ├── ChatInterface.jsx # Main chat UI
│   │   │   ├── ContactList.jsx  # User contact list
│   │   │   ├── KeyManager.jsx   # Key generation/management
│   │   │   ├── MessageList.jsx  # Message display
│   │   │   └── FileUpload.jsx   # File upload component
│   │   ├── hooks/
│   │   │   ├── useKeyExchange.js # Key exchange logic
│   │   │   ├── useEncryption.js  # Encryption utilities
│   │   │   └── useSocket.js     # Socket.io hook
│   │   ├── services/
│   │   │   ├── ApiClient.js     # HTTP client
│   │   │   ├── CryptoService.js # Web Crypto API wrapper
│   │   │   └── SecureStorage.js # IndexedDB key storage
│   │   └── utils/
│   │       └── replay-protection.js # Replay attack prevention
│   └── package.json
│
└── README.md
```

## Usage

### First Time Setup

1. Start both backend and frontend servers as described above.
2. Open the application in your browser at `http://localhost:3000`.
3. Register a new user account with a username and password.
4. After registration, you will be prompted to log in.
5. Upon first login, the system will generate your cryptographic key pair (ECC P-384).
6. Your private key will be encrypted and stored locally in IndexedDB.

### Sending Messages

1. Select a contact from the contact list.
2. Type your message in the input field.
3. Click send. The message will be encrypted client-side before transmission.
4. The recipient will receive the encrypted message and decrypt it automatically.

### Sending Files

1. Click the file upload button in the chat interface.
2. Select a file to send.
3. The file will be encrypted client-side before upload.
4. The recipient can download and decrypt the file automatically.

### Two-Factor Authentication

1. After entering your username and password, you will receive a 6-digit 2FA code.
2. Enter the code in the provided field.
3. Upon successful verification, you will be logged in.

## Security Features

### Encryption

- All messages are encrypted using AES-256-GCM with a unique IV per message.
- Files are encrypted with ephemeral keys that are themselves encrypted with the session key.
- Private keys are encrypted using PBKDF2 (100,000 iterations) before storage.

### Key Exchange

- Custom protocol using static ECDH with SHA-256 key derivation.
- Session keys are derived independently by both parties without network transmission.
- Digital signatures ensure authenticity and prevent MITM attacks.

### Replay Protection

- Sequence numbers prevent message reordering and replay.
- Timestamps ensure messages are within a valid time window (5 minutes).
- Nonces prevent duplicate message acceptance.

### Authentication

- Passwords are hashed using bcrypt with salt.
- JWT tokens are used for session management.
- Two-factor authentication adds an additional security layer.

## Development

### Backend Scripts

```bash
# Start server
npm start

# Start with auto-reload (development)
npm run dev

# Clear database (removes all users, messages, and files)
npm run clear-db
```

### Frontend Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build
```

### Database Management

To clear all data and start fresh:

```bash
cd backend
npm run clear-db
```

This will remove all users, messages, and files from the database.

## Configuration

### Backend Environment Variables

- `PORT`: Server port (default: 5000)
- `MONGO_URI`: MongoDB connection string (default: mongodb://localhost:27017/e2ee-messenger)
- `JWT_SECRET`: Secret key for JWT token signing
- `CLIENT_URL`: Allowed CORS origin for frontend
- `SSL_KEY_PATH`: Path to SSL private key (optional, for HTTPS)
- `SSL_CERT_PATH`: Path to SSL certificate (optional, for HTTPS)

### Frontend Environment Variables

- `VITE_API_BASE_URL`: Backend API base URL (default: http://localhost:5000/api)

## Security Considerations

- This application is designed for educational and demonstration purposes.
- For production use, implement additional security measures:
  - Use HTTPS in production (configure SSL certificates)
  - Implement rate limiting
  - Add input validation and sanitization
  - Implement key rotation mechanisms
  - Add perfect forward secrecy with ephemeral keys
  - Regular security audits and penetration testing

## Troubleshooting

### MongoDB Connection Issues

If you see "MongoDB connection error":

1. Ensure MongoDB is running: `mongod` or check service status
2. Verify the connection string in `.env` matches your MongoDB setup
3. Check MongoDB logs for errors

### Port Already in Use

If port 5000 or 3000 is already in use:

1. Change the port in your `.env` file
2. Update the frontend API URL if backend port changed
3. Kill the process using the port:
   - Windows: `netstat -ano | findstr :5000` then `taskkill /PID <pid> /F`
   - Mac/Linux: `lsof -ti:5000 | xargs kill`

### Key Generation Issues

If keys fail to generate:

1. Check browser console for errors
2. Ensure Web Crypto API is supported (modern browsers)
3. Clear browser IndexedDB and try again
4. Check that IndexedDB is not blocked by browser settings

### CORS Errors

If you see CORS errors:

1. Verify `CLIENT_URL` in backend `.env` matches your frontend URL
2. Check that the frontend is accessing the correct backend URL
3. Restart the backend server after changing `.env`

## Logging

Security events are logged to `backend/logs/security.log`, including:

- Authentication attempts (success/failure)
- Key exchange events
- Replay attack detections
- Invalid signature attempts
- Failed decryptions
- Metadata access events

## License

This project is developed for educational purposes as part of a semester project.

## Contributors

[Add your team members or contributors here]

## Acknowledgments

- Web Crypto API for cryptographic operations
- React.js community for excellent documentation
- Socket.io for real-time communication capabilities

