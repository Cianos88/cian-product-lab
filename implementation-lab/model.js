function calculate(data) {
  const before = data.beforeMinutes;
  const after = data.reviewMinutes + (data.exceptionRate / 100) * data.exceptionMinutes;
  const unitSaving = ((before - after) / 60) * data.hourlyRate - data.unitCost;
  const hours = (data.volume * (before - after)) / 60;
  const net = data.volume * unitSaving - data.monthlyCost;
  return {
    hours, before, after, net,
    firstYear: net * 12 - data.setupCost,
    payback: net > 0 ? data.setupCost / net : null,
    breakEven: unitSaving > 0 ? Math.ceil(data.monthlyCost / unitSaving) : null,
    qualityPassed: data.pilotQuality >= data.qualityFloor
  };
}

if (typeof module !== 'undefined') module.exports = calculate;
