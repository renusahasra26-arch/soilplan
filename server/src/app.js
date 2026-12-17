const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());          // lets React (port 5173) call this API
app.use(express.json());  // reads JSON from request bodies

app.get('/api/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.json({ status: 'ok', db: dbConnected ? 'connected' : 'disconnected' });
});

module.exports = app;