const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const fertilizerSchema = new mongoose.Schema(
  { name: String, kg: Number, bags: Number, bagKg: Number },
  { _id: false }
);

const stepSchema = new mongoose.Schema(
  {
    label: String,
    dayAfterSowing: Number,
    ureaKg: Number,
    dapKg: Number,
    mopKg: Number,
    done: { type: Boolean, default: false },
  },
  { _id: false }
);

const planSchema = new mongoose.Schema(
  {
    plot: { type: ObjectId, ref: 'Plot', required: true },
    soilTest: { type: ObjectId, ref: 'SoilTest', required: true },
    crop: { type: ObjectId, ref: 'Crop', required: true },
    cropName: { type: String, required: true },
    areaAcres: { type: Number, required: true },
    ratings: { n: String, p: String, k: String },
    dosePerHa: { n: Number, p: Number, k: Number },
    fertilizers: [fertilizerSchema],
    schedule: [stepSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Plan', planSchema);