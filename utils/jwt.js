const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT token containing user identity and role payload.
 * @param {Object} payload - Data to encode inside token (id, username, email, role)
 * @returns {string} Signed JWT token
 */
const generateToken = (payload) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured in environment variables.');
  }

  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
};

/**
 * Verifies a JWT token and returns the decoded payload.
 * @param {string} token - Raw JWT token string
 * @returns {Object} Decoded token claims
 */
const verifyToken = (token) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured in environment variables.');
  }

  return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = {
  generateToken,
  verifyToken,
};
