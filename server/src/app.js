const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const cropRoutes = require('./routes/cropRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(cors());          // lets the React app (port 5173) call this API
app.use(express.json());  // reads JSON from request bodies

// Health check
app.get('/api/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.json({ status: 'ok', db: dbConnected ? 'connected' : 'disconnected' });
});

// Routes
app.use('/api/crops', cropRoutes);

// Must come AFTER all routes
app.use(notFound);
app.use(errorHandler);

module.exports = app;