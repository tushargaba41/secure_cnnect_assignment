const mongoose = require('mongoose');

/**
 * Establishes connection to MongoDB using the MONGODB_URI environment variable.
 */
const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in environment variables.');
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`[database] MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[database] Connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
