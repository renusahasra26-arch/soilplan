const Plot = require('../models/Plot');
const SoilTest = require('../models/SoilTest');
const Plan = require('../models/Plan');

// Only accept known fields (stops users setting fields like _id or createdAt)
const pickPlotFields = ({ name, village, areaAcres }) => ({ name, village, areaAcres });

async function getPlots(req, res) {
  const plots = await Plot.find().sort({ createdAt: -1 });
  res.json(plots);
}

async function getPlotById(req, res) {
  const plot = await Plot.findById(req.params.id);
  if (!plot) return res.status(404).json({ message: 'Plot not found' });
  res.json(plot);
}

async function createPlot(req, res) {
  const plot = await Plot.create(pickPlotFields(req.body));
  res.status(201).json(plot);
}

async function updatePlot(req, res) {
  const plot = await Plot.findById(req.params.id);
  if (!plot) return res.status(404).json({ message: 'Plot not found' });
  const updates = pickPlotFields(req.body);
  Object.keys(updates).forEach((key) => {
    if (updates[key] !== undefined) plot[key] = updates[key];
  });
  await plot.save();
  res.json(plot);
}

// Deleting a plot also deletes its soil tests and plans (no orphan data)
async function deletePlot(req, res) {
  const plot = await Plot.findByIdAndDelete(req.params.id);
  if (!plot) return res.status(404).json({ message: 'Plot not found' });
  await SoilTest.deleteMany({ plot: plot._id });
  await Plan.deleteMany({ plot: plot._id });
  res.json({ message: 'Plot and its soil tests and plans deleted' });
}

module.exports = { getPlots, getPlotById, createPlot, updatePlot, deletePlot };