const mongoose = require('mongoose');

// One split of the nitrogen dose, e.g. "50% at sowing"
const splitSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    dayAfterSowing: { type: Number, required: true, min: 0 },
    nPercent: { type: Number, required: true, min: 1, max: 100 },
  },
  { _id: false }
);

const cropSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
      unique: true,
    },
    season: {
      type: String,
      enum: ['Kharif', 'Rabi', 'Zaid', 'Any'],
      default: 'Any',
    },
    // Recommended dose in kg per hectare
    recommendedDose: {
      n: { type: Number, required: [true, 'N dose is required'], min: 0 },
      p: { type: Number, required: [true, 'P dose is required'], min: 0 },
      k: { type: Number, required: [true, 'K dose is required'], min: 0 },
    },
    nSplits: {
      type: [splitSchema],
      validate: {
        validator: (splits) =>
          splits.length > 0 &&
          splits.reduce((sum, s) => sum + s.nPercent, 0) === 100,
        message: 'Nitrogen splits must add up to 100%',
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Crop', cropSchema);