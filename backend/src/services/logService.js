const winston = require('winston');

// Ensure the logs directory exists
const logDir = 'logs';
if (!require('fs').existsSync(logDir)) {
    require('fs').mkdirSync(logDir);
}

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(info => `${info.timestamp} [${info.level.toUpperCase()}]: ${info.message} (User: ${info.user_id || 'N/A'}) - ${JSON.stringify(info.details)}`)
  ),
  transports: [
    new winston.transports.File({ filename: `${logDir}/security.log`, level: 'info' }),
    new winston.transports.Console({ format: winston.format.simple() }),
  ],
});

const logEvent = (type, userId, details) => {
  // Logs must be maintained for all specified events
  logger.info({
    event_type: type,
    user_id: userId,
    details: details,
  });
};

module.exports = {
  // 1. Authentication attempts
  logAuthAttempt: (username, success, ip) => 
    logEvent('AUTH_ATTEMPT', username, { success, ip }),
  // 2. Key exchange attempts
  logKeyExchange: (userA, userB, step) => 
    logEvent('KEY_EXCHANGE', userA, { partner: userB, step }),
  // 3. Detected replay attacks (Server-side check placeholder)
  logReplayDetection: (userId, messageId) => 
    logEvent('REPLAY_DETECTED', userId, { messageId, mitigation: 'Rejected' }),
  // 4. Invalid signatures
  logInvalidSignature: (userId, source, reason) => 
    logEvent('INVALID_SIGNATURE', userId, { source, reason }),
  // 5. Failed message decryptions (Client reports server)
  logDecryptionFailure: (userId, messageId) =>
    logEvent('FAILED_DECRYPTION_REPORT', userId, { messageId, note: 'MAC/Tag Mismatch reported by client' }),
  // 6. Server-side metadata access
  logMetadataAccess: (userId, action, resourceId) =>
    logEvent('METADATA_ACCESS', userId, { action, resourceId }),
  // 7. Two-factor authentication events
  logTwoFactorEvent: (userId, phase, extra) =>
    logEvent('TWO_FACTOR', userId, { phase, ...extra }),
};