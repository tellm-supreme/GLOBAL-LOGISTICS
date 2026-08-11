const shipmentStore = require('./shipmentStore');

const track = async (trackingNumber) => {
  // Simulate async DB/API call
  await new Promise(resolve => setTimeout(resolve, 300));
  return shipmentStore.get(trackingNumber);
};

module.exports = { track };
