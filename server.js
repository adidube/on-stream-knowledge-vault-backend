const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { connectDB } = require('./config/db');
const { errorHandler } = require('./middleware/error');

// Route Imports
const authRoutes = require('./routes/authRoutes');
const questionRoutes = require('./routes/questionRoutes');
const formulaRoutes = require('./routes/formulaRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const aiRoutes = require('./routes/aiRoutes');
const backupRoutes = require('./routes/backupRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploads static folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Basic Route for API Status
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    message: 'ChemE Knowledge Vault API is running smoothly 🌸',
    timestamp: new Date()
  });
});

// API Routes Mounting
app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/formulas', formulaRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/backup', backupRoutes);

// Global Error Handler Middleware
app.use(errorHandler);

// Connect to database
connectDB();

// Only listen locally, export app for Vercel serverless environment
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 Server running locally on port ${PORT}`);
  });
}

module.exports = app;
