const express = require('express');
const {
  createPlan, getPlans, getPlanById, updateScheduleStep, deletePlan,
} = require('../controllers/planController');

const router = express.Router();

router.route('/').get(getPlans).post(createPlan);
router.route('/:id').get(getPlanById).delete(deletePlan);
router.patch('/:id/schedule/:stepIndex', updateScheduleStep);

module.exports = router;