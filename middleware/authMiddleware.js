const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');

/**
 * Custom JWT Authentication Middleware
 * Extracts Bearer token from Authorization header (or cookie fallback),
 * verifies signature and expiration, and attaches user info to req.user.
 */
const authenticateJWT = async (req, res, next) => {
  try {
    let token = null;

    // 1. Check standard Authorization: Bearer <token> header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    // 2. Optional cookie fallback if token is sent via Cookie header
    if (!token && req.headers.cookie) {
      const cookies = req.headers.cookie.split(';').reduce((acc, item) => {
        const [key, value] = item.trim().split('=');
        acc[key] = value;
        return acc;
      }, {});
      if (cookies.token) {
        token = cookies.token;
      }
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      });
    }

    // Verify JWT token
    const decoded = verifyToken(token);

    // Confirm user still exists in database
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token: user no longer exists',
      });
    }

    // Attach authenticated user object to request
    req.user = {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: invalid or expired token',
    });
  }
};

module.exports = authenticateJWT;
