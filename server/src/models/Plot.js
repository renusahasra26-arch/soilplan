const mongoose = require('mongoose');

const plotSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Plot name is required'], trim: true, maxlength: 100 },
    village: { type: String, trim: true, maxlength: 100 },
    areaAcres: {
      type: Number,
      required: [true, 'Area is required'],
      min: [0.01, 'Area must be greater than 0'],
      max: [1000, 'Area seems too large'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Plot', plotSchema);