const User = require('../models/User');
const AppError = require('../utils/AppError');
const { generateToken } = require('../utils/jwt');
const appEvents = require('../events/appEvents');

/**
 * Registers a new user after checking for duplicate emails and hashing password.
 */
const registerUser = async ({ username, email, password, role }) => {
  if (!username || !email || !password) {
    throw new AppError('Username, email, and password are required', 400);
  }

  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters long', 400);
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError('Email is already registered', 409);
  }

  // Only allow valid roles; default to 'user'
  const assignedRole = role === 'admin' ? 'admin' : 'user';

  // Password hashing happens automatically in User model pre-save hook
  const user = await User.create({
    username: username.trim(),
    email: normalizedEmail,
    password,
    role: assignedRole,
  });

  // Emit custom EventEmitter event
  appEvents.emit('userRegistered', {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
  });

  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
  };
};

/**
 * Authenticates a user via email & password and returns a signed JWT token.
 */
const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const normalizedEmail = email.toLowerCase().trim();

  // Explicitly select password field since select: false is set on schema
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordMatch = await user.comparePassword(password);
  if (!isPasswordMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = generateToken({
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
  });

  // Emit custom EventEmitter event
  appEvents.emit('userLoggedIn', {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
    },
  };
};

module.exports = {
  registerUser,
  loginUser,
};
