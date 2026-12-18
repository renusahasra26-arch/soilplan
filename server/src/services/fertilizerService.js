// Soil test ratings in kg/ha (TNAU soil rating chart). Ranges vary by state/lab.
const SOIL_RATINGS = {
  n: { low: 240, high: 480 },
  p: { low: 11, high: 22 },
  k: { low: 110, high: 280 },
};

// Soil Health Card rule: Low +30%, Medium as-is, High -30%
const DOSE_MULTIPLIER = { Low: 1.3, Medium: 1.0, High: 0.7 };

// Nutrient content of each fertilizer (fraction) and bag size in kg
const FERTILIZERS = {
  urea: { n: 0.46, bagKg: 45 },
  dap: { n: 0.18, p: 0.46, bagKg: 50 },
  mop: { k: 0.6, bagKg: 50 },
};

const ACRE_TO_HECTARE = 0.4047;

const round1 = (x) => Math.round(x * 10) / 10;

// 1. Rate one soil nutrient as Low / Medium / High
function rateNutrient(nutrient, value) {
  const { low, high } = SOIL_RATINGS[nutrient];
  if (value < low) return 'Low';
  if (value > high) return 'High';
  return 'Medium';
}

// 2. Adjust the crop's recommended dose (kg/ha) using the soil ratings
function adjustDose(recommendedDose, ratings) {
  return {
    n: recommendedDose.n * DOSE_MULTIPLIER[ratings.n],
    p: recommendedDose.p * DOSE_MULTIPLIER[ratings.p],
    k: recommendedDose.k * DOSE_MULTIPLIER[ratings.k],
  };
}

// 3. Convert nutrient needs (kg for the whole plot) into fertilizer kg
function nutrientsToFertilizers(needs) {
  const dapKg = needs.p / FERTILIZERS.dap.p;          // DAP covers all phosphorus
  const nFromDap = dapKg * FERTILIZERS.dap.n;         // ...and supplies some nitrogen
  const ureaKg = Math.max(0, (needs.n - nFromDap) / FERTILIZERS.urea.n);
  const mopKg = needs.k / FERTILIZERS.mop.k;          // MOP covers all potassium
  return { ureaKg, dapKg, mopKg, nFromDap };
}

// 4. Split the dose across growth stages.
//    DAP and MOP go in at the first (basal) split; nitrogen follows the crop's splits.
//    DAP's nitrogen is counted first, so less urea is needed early on.
function buildSchedule(nSplits, totalN, { dapKg, mopKg, nFromDap }) {
  let dapNLeft = nFromDap;
  return nSplits
    .slice()
    .sort((a, b) => a.dayAfterSowing - b.dayAfterSowing)
    .map((split, index) => {
      const splitN = (totalN * split.nPercent) / 100;
      const nCoveredByDap = Math.min(dapNLeft, splitN);
      dapNLeft -= nCoveredByDap;
      const ureaKg = (splitN - nCoveredByDap) / FERTILIZERS.urea.n;
      return {
        label: split.label,
        dayAfterSowing: split.dayAfterSowing,
        ureaKg: round1(ureaKg),
        dapKg: index === 0 ? round1(dapKg) : 0,
        mopKg: index === 0 ? round1(mopKg) : 0,
        done: false,
      };
    });
}

// Main function: soil test + crop + area -> full plan
function generatePlan({ soil, crop, areaAcres }) {
  const ratings = {
    n: rateNutrient('n', soil.n),
    p: rateNutrient('p', soil.p),
    k: rateNutrient('k', soil.k),
  };
  const dosePerHa = adjustDose(crop.recommendedDose, ratings);
  const areaHa = areaAcres * ACRE_TO_HECTARE;
  const needs = { n: dosePerHa.n * areaHa, p: dosePerHa.p * areaHa, k: dosePerHa.k * areaHa };
  const fert = nutrientsToFertilizers(needs);

  const fertilizers = [
    { name: 'Urea', kg: round1(fert.ureaKg), bags: round1(fert.ureaKg / FERTILIZERS.urea.bagKg), bagKg: FERTILIZERS.urea.bagKg },
    { name: 'DAP', kg: round1(fert.dapKg), bags: round1(fert.dapKg / FERTILIZERS.dap.bagKg), bagKg: FERTILIZERS.dap.bagKg },
    { name: 'MOP', kg: round1(fert.mopKg), bags: round1(fert.mopKg / FERTILIZERS.mop.bagKg), bagKg: FERTILIZERS.mop.bagKg },
  ];

  return {
    ratings,
    dosePerHa: { n: round1(dosePerHa.n), p: round1(dosePerHa.p), k: round1(dosePerHa.k) },
    fertilizers,
    schedule: buildSchedule(crop.nSplits, needs.n, fert),
  };
}

module.exports = { rateNutrient, adjustDose, nutrientsToFertilizers, buildSchedule, generatePlan, SOIL_RATINGS };