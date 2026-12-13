const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authenticateJWT = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

// Public Authentication Routes
router.post('/signup', authController.signup);
router.post('/login', authController.login);

// Protected Route (Requires valid JWT)
router.get('/profile', authenticateJWT, authController.getProfile);

// Protected + Admin-Only RBAC Route (Requires valid JWT + 'admin' role)
router.get('/admin', authenticateJWT, authorizeRoles('admin'), authController.getAdminDashboard);

module.exports = router;
