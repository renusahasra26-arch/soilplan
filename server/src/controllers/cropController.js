const Crop = require('../models/Crop');

// GET /api/crops
async function getCrops(req, res) {
  const crops = await Crop.find().sort({ name: 1 });
  res.json(crops);
}

// GET /api/crops/:id
async function getCropById(req, res) {
  const crop = await Crop.findById(req.params.id);
  if (!crop) return res.status(404).json({ message: 'Crop not found' });
  res.json(crop);
}

// POST /api/crops
async function createCrop(req, res) {
  const crop = await Crop.create(req.body);
  res.status(201).json(crop);
}

// PUT /api/crops/:id
async function updateCrop(req, res) {
  const crop = await Crop.findById(req.params.id);
  if (!crop) return res.status(404).json({ message: 'Crop not found' });
  Object.assign(crop, req.body);
  await crop.save(); // save() runs all validators again
  res.json(crop);
}

// DELETE /api/crops/:id
async function deleteCrop(req, res) {
  const crop = await Crop.findByIdAndDelete(req.params.id);
  if (!crop) return res.status(404).json({ message: 'Crop not found' });
  res.json({ message: 'Crop deleted' });
}

module.exports = { getCrops, getCropById, createCrop, updateCrop, deleteCrop };