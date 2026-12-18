const mongoose = require('mongoose');

// Same rules for N, P and K (kg/ha)
const nutrient = (label) => ({
  type: Number,
  required: [true, `${label} is required`],
  min: [0, `${label} cannot be negative`],
  max: [2000, `${label} value seems too high`],
});

const soilTestSchema = new mongoose.Schema(
  {
    plot: { type: mongoose.Schema.Types.ObjectId, ref: 'Plot', required: true },
    n: nutrient('Nitrogen'),
    p: nutrient('Phosphorus'),
    k: nutrient('Potassium'),
    ph: {
      type: Number,
      min: [0, 'pH must be between 0 and 14'],
      max: [14, 'pH must be between 0 and 14'],
    },
    testedOn: {
      type: Date,
      default: Date.now,
      validate: {
        validator: (date) => date <= new Date(),
        message: 'Test date cannot be in the future',
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SoilTest', soilTestSchema);