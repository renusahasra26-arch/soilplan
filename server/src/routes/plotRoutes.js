const express = require('express');
const { getPlots, getPlotById, createPlot, updatePlot, deletePlot } = require('../controllers/plotController');
const { getSoilTestsForPlot, createSoilTest } = require('../controllers/soilTestController');

const router = express.Router();

router.route('/').get(getPlots).post(createPlot);
router.route('/:id').get(getPlotById).put(updatePlot).delete(deletePlot);
router.route('/:plotId/soil-tests').get(getSoilTestsForPlot).post(createSoilTest);

module.exports = router;