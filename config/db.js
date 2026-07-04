const mongoose = require('mongoose');
require('dotenv').config(); // Load environment variables from .env

const connectDB = async () => {
  try {
    const dbURI = process.env.MONGO_URI; // Use Mongo URI from environment variable
    await mongoose.connect(dbURI); // Cleaned: no deprecated options
    console.log('MongoDB connected');
  } catch (err) {
    console.error('Error connecting to MongoDB:', err);
    process.exit(1); // Exit the process if connection fails
  }
};

module.exports = connectDB;
