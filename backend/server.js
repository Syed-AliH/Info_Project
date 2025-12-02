const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const app = require('./src/app');
const { initSocketServer } = require('./src/services/socketService');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

function createServer() {
  const keyPath = process.env.SSL_KEY_PATH;
  const certPath = process.env.SSL_CERT_PATH;

  if (keyPath && certPath) {
    const resolvedKey = path.resolve(__dirname, keyPath);
    const resolvedCert = path.resolve(__dirname, certPath);

    if (fs.existsSync(resolvedKey) && fs.existsSync(resolvedCert)) {
      const options = {
        key: fs.readFileSync(resolvedKey),
        cert: fs.readFileSync(resolvedCert),
      };
      console.log('🔐 Starting HTTPS server');
      console.log(`SSL key: ${resolvedKey}`);
      console.log(`SSL cert: ${resolvedCert}`);
      return https.createServer(options, app);
    }

    console.warn('⚠️ SSL paths provided but files not found. Falling back to HTTP.');
  }

  console.log('🌐 Starting HTTP server');
  return http.createServer(app);
}

const server = createServer();

// Initialize Socket.io using the chosen server instance
initSocketServer(server);

// Start listening
server.listen(PORT, () => {
  const protocol = server instanceof https.Server ? 'https' : 'http';
  console.log(`Server running on ${protocol.toUpperCase()} port ${PORT}`);
  console.log(`API available at ${protocol}://localhost:${PORT}/api`);
});