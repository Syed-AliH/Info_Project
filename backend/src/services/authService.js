const bcrypt = require('bcrypt');
const SALT_ROUNDS = 10;

const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  // Store passwords securely (salted + hashed using bcrypt/argon2) - Constraint 2.1.1
  const passwordHash = await bcrypt.hash(password, salt);
  return { passwordHash, salt };
};

const verifyPassword = async (password, passwordHash) => {
  return bcrypt.compare(password, passwordHash);
};

module.exports = { hashPassword, verifyPassword };