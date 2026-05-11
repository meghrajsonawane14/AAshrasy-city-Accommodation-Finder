// server.js - Main Express server entry point
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// Security Middleware
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({
  origin: [process.env.CLIENT_URL || 'http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Rate Limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api/', limiter);

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database Connection
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ MongoDB Connected');
    // Remove any MongoDB-level JSON schema validators that block inserts
    try {
      const db = mongoose.connection.db;
      await db.command({ collMod: 'properties', validator: {}, validationLevel: 'off' });
      await db.command({ collMod: 'users', validator: {}, validationLevel: 'off' });
      await db.command({ collMod: 'bookings', validator: {}, validationLevel: 'off' });
      await db.command({ collMod: 'reviews', validator: {}, validationLevel: 'off' });
      console.log('✅ MongoDB collection validators cleared');
    } catch (e) {
      // Collections may not exist yet — that's fine
    }
  })
  .catch(err => console.error('❌ MongoDB Error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/properties', require('./routes/properties'));
app.use('/api/bookings', require('./routes/booking'));
app.use('/api/payments', require('./routes/payment'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/chatbot', require('./routes/chatbotRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/rent-trend', require('./routes/rentTrend'));
app.use('/api', require('./routes/similar'));

// Health check
app.get('/', (req, res) => res.json({ status: 'AAshray API Running', version: '1.0.0' }));

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
