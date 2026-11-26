// server/app.js
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// ---------- MIDDLEWARE ----------
app.use(cors());                          // Frontend se requests allow karne ke liye
app.use(express.json());                  // JSON body parse karne ke liye
app.use(express.urlencoded({ extended: true }));

// Static files serve karo (frontend ke liye)
app.use(express.static(path.join(__dirname, '..', 'public')));

// ---------- ROUTES ----------
// Health check route (test karne ke liye)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'DevPulse API is running',
    timestamp: new Date().toISOString()
  });
});

// server/app.js (middle mein kahin)
const githubRoutes = require('./routes/githubRoutes');

// ... (health check route ke baad)
app.use('/api/github', githubRoutes);


// ---------- 404 HANDLER ----------
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ---------- GLOBAL ERROR HANDLER ----------
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

// Ye line sabse zaroori hai! Iske bina server.js ko app nahi milega.
module.exports = app;