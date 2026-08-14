const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data', 'shipments.json');

const STATUS_LABELS = {
  in_transit: 'In Transit',
  delivered: 'Delivered',
  customs: 'Awaiting Customs',
  pending: 'Pending Pickup'
};

const readAll = () => {
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw);
};

const writeAll = (shipments) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(shipments, null, 2));
};

const list = () => {
  const shipments = readAll();
  return Object.values(shipments).sort((a, b) => a.trackingNumber.localeCompare(b.trackingNumber));
};

const get = (trackingNumber) => {
  const shipments = readAll();
  return shipments[trackingNumber.toUpperCase()] || null;
};

const generateTrackingNumber = (shipments) => {
  let candidate;
  do {
    candidate = `XG${Math.floor(100000 + Math.random() * 900000)}`;
  } while (shipments[candidate]);
  return candidate;
};

const create = (data) => {
  const shipments = readAll();
  const trackingNumber = generateTrackingNumber(shipments);
  const statusCode = data.statusCode || 'pending';

  const shipment = {
    trackingNumber,
    status: STATUS_LABELS[statusCode] || data.status || 'Pending Pickup',
    statusCode,
    origin: data.origin || '',
    destination: data.destination || '',
    service: data.service || '',
    estimatedDelivery: data.estimatedDelivery || '',
    shipper: data.shipper || '',
    recipient: data.recipient || '',
    weight: data.weight || '',
    dimensions: data.dimensions || '',
    timeline: Array.isArray(data.timeline) ? data.timeline : []
  };

  shipments[trackingNumber] = shipment;
  writeAll(shipments);
  return shipment;
};

const update = (trackingNumber, data) => {
  const shipments = readAll();
  const key = trackingNumber.toUpperCase();
  const existing = shipments[key];
  if (!existing) return null;

  const statusCode = data.statusCode || existing.statusCode;
  const updated = {
    ...existing,
    ...data,
    trackingNumber: existing.trackingNumber,
    statusCode,
    status: data.status || STATUS_LABELS[statusCode] || existing.status,
    timeline: Array.isArray(data.timeline) ? data.timeline : existing.timeline
  };

  shipments[key] = updated;
  writeAll(shipments);
  return updated;
};

const remove = (trackingNumber) => {
  const shipments = readAll();
  const key = trackingNumber.toUpperCase();
  if (!shipments[key]) return false;
  delete shipments[key];
  writeAll(shipments);
  return true;
};

module.exports = { list, get, create, update, remove, STATUS_LABELS };
