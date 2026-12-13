const authService = require('../services/authService');
const User = require('../models/User');

/**
 * POST /api/auth/signup
 * Registers a new user account.
 */
const signup = async (req, res, next) => {
  try {
    const { username, email, password, role } = req.body;
    const newUser = await authService.registerUser({ username, email, password, role });

    return res.status(201).json({
      success: true,
      message: 'User registered',
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticates user credentials and issues a JWT token.
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { token, user } = await authService.loginUser({ email, password });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/profile
 * Protected route returning the currently logged-in user's profile.
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    return res.status(200).json({
      success: true,
      message: 'Protected profile retrieved successfully',
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/admin
 * Protected + RBAC route accessible only by users with role === 'admin'.
 */
const getAdminDashboard = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const users = await User.find().select('username email role createdAt');

    return res.status(200).json({
      success: true,
      message: 'Welcome to the Admin Dashboard',
      admin: req.user,
      stats: {
        totalUsers,
      },
      users,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  login,
  getProfile,
  getAdminDashboard,
};
