const express = require('express');
const {
  getCrops, getCropById, createCrop, updateCrop, deleteCrop,
} = require('../controllers/cropController');

const router = express.Router();

router.route('/').get(getCrops).post(createCrop);
router.route('/:id').get(getCropById).put(updateCrop).delete(deleteCrop);

module.exports = router;