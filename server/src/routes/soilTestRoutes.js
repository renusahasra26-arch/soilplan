const express = require('express');
const { deleteSoilTest } = require('../controllers/soilTestController');

const router = express.Router();
router.delete('/:id', deleteSoilTest);

module.exports = router;