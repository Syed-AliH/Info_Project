const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/e2ee-messenger';
    await mongoose.connect(mongoURI);
    console.log('MongoDB connected successfully.');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    console.error('Please ensure MongoDB is running and MONGO_URI is set in .env');
    // Don't exit - let the server start but log the error
    // The server can still run, but database operations will fail
  }
};

module.exports = connectDB;