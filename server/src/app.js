const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const cropRoutes = require('./routes/cropRoutes');
const plotRoutes = require('./routes/plotRoutes');
const soilTestRoutes = require('./routes/soilTestRoutes');
const planRoutes = require('./routes/planRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.json({ status: 'ok', db: dbConnected ? 'connected' : 'disconnected' });
});

app.use('/api/crops', cropRoutes);
app.use('/api/plots', plotRoutes);
app.use('/api/soil-tests', soilTestRoutes);
app.use('/api/plans', planRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;