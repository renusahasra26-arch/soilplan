const Plot = require('../models/Plot');
const SoilTest = require('../models/SoilTest');
const Plan = require('../models/Plan');

// GET /api/plots/:plotId/soil-tests
async function getSoilTestsForPlot(req, res) {
  const plot = await Plot.findById(req.params.plotId);
  if (!plot) return res.status(404).json({ message: 'Plot not found' });
  const tests = await SoilTest.find({ plot: plot._id }).sort({ testedOn: -1 });
  res.json(tests);
}

// POST /api/plots/:plotId/soil-tests
async function createSoilTest(req, res) {
  const plot = await Plot.findById(req.params.plotId);
  if (!plot) return res.status(404).json({ message: 'Plot not found' });
  const { n, p, k, ph, testedOn } = req.body;
  const test = await SoilTest.create({ plot: plot._id, n, p, k, ph, testedOn });
  res.status(201).json(test);
}

// DELETE /api/soil-tests/:id
async function deleteSoilTest(req, res) {
  const test = await SoilTest.findByIdAndDelete(req.params.id);
  if (!test) return res.status(404).json({ message: 'Soil test not found' });
  await Plan.deleteMany({ soilTest: test._id });
  res.json({ message: 'Soil test and its plans deleted' });
}

module.exports = { getSoilTestsForPlot, createSoilTest, deleteSoilTest };