const { generatePlan } = require('../src/services/fertilizerService');

const crop = {
  recommendedDose: { n: 80, p: 60, k: 40 }, // Paddy, Kharif (AP)
  nSplits: [
    { label: 'Basal', dayAfterSowing: 0, nPercent: 33 },
    { label: 'Active tillering', dayAfterSowing: 25, nPercent: 33 },
    { label: 'Panicle initiation', dayAfterSowing: 50, nPercent: 34 },
  ],
};

const plan = generatePlan({ soil: { n: 200, p: 15, k: 300 }, crop, areaAcres: 1 });
console.log(JSON.stringify(plan, null, 2));