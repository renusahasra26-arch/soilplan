const SoilTest = require('../models/SoilTest');
const Crop = require('../models/Crop');
const Plan = require('../models/Plan');
const { generatePlan } = require('../services/fertilizerService');

// POST /api/plans   body: { soilTestId, cropId }
async function createPlan(req, res) {
  const { soilTestId, cropId } = req.body;
  if (!soilTestId || !cropId) {
    return res.status(400).json({ message: 'soilTestId and cropId are required' });
  }

  const soilTest = await SoilTest.findById(soilTestId).populate('plot');
  if (!soilTest) return res.status(404).json({ message: 'Soil test not found' });
  if (!soilTest.plot) return res.status(404).json({ message: 'Plot for this soil test no longer exists' });

  const crop = await Crop.findById(cropId);
  if (!crop) return res.status(404).json({ message: 'Crop not found' });

  const result = generatePlan({ soil: soilTest, crop, areaAcres: soilTest.plot.areaAcres });

  const plan = await Plan.create({
    plot: soilTest.plot._id,
    soilTest: soilTest._id,
    crop: crop._id,
    cropName: crop.name,
    areaAcres: soilTest.plot.areaAcres,
    ...result,
  });
  res.status(201).json(plan);
}

// GET /api/plans  (optional filter: ?plotId=...)
async function getPlans(req, res) {
  const filter = req.query.plotId ? { plot: req.query.plotId } : {};
  const plans = await Plan.find(filter).sort({ createdAt: -1 });
  res.json(plans);
}

async function getPlanById(req, res) {
  const plan = await Plan.findById(req.params.id);
  if (!plan) return res.status(404).json({ message: 'Plan not found' });
  res.json(plan);
}

// PATCH /api/plans/:id/schedule/:stepIndex   body: { done: true }
async function updateScheduleStep(req, res) {
  const { done } = req.body;
  if (typeof done !== 'boolean') {
    return res.status(400).json({ message: '"done" must be true or false' });
  }
  const plan = await Plan.findById(req.params.id);
  if (!plan) return res.status(404).json({ message: 'Plan not found' });

  const index = Number(req.params.stepIndex);
  if (!Number.isInteger(index) || index < 0 || index >= plan.schedule.length) {
    return res.status(400).json({ message: 'Invalid schedule step' });
  }
  plan.schedule[index].done = done;
  await plan.save();
  res.json(plan);
}

async function deletePlan(req, res) {
  const plan = await Plan.findByIdAndDelete(req.params.id);
  if (!plan) return res.status(404).json({ message: 'Plan not found' });
  res.json({ message: 'Plan deleted' });
}

module.exports = { createPlan, getPlans, getPlanById, updateScheduleStep, deletePlan };