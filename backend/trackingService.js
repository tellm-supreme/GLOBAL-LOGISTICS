// ─── Demo Tracking Data ───────────────────────────────────────────────────────
// In production, replace this with a real database query or third-party API call.

const demoShipments = {
  'GL123456': {
    trackingNumber: 'GL123456',
    status: 'In Transit',
    statusCode: 'in_transit',
    origin: 'Lagos, Nigeria',
    destination: 'London, United Kingdom',
    service: 'Air Freight',
    estimatedDelivery: '2026-06-25',
    shipper: 'Acme Corp',
    recipient: 'John Smith',
    weight: '45 kg',
    dimensions: '60cm x 40cm x 30cm',
    timeline: [
      { date: '2026-06-18 08:00', location: 'Lagos, Nigeria', event: 'Shipment picked up', status: 'completed' },
      { date: '2026-06-18 14:30', location: 'Lagos, Nigeria', event: 'Customs clearance - Export', status: 'completed' },
      { date: '2026-06-19 02:00', location: 'Lagos Murtala Muhammed Airport', event: 'Departed origin facility', status: 'completed' },
      { date: '2026-06-19 10:45', location: 'Dubai, UAE', event: 'Arrived at transit hub', status: 'completed' },
      { date: '2026-06-20 06:00', location: 'Dubai, UAE', event: 'Departed transit hub', status: 'current' },
      { date: '2026-06-22 09:00', location: 'Heathrow Airport, London', event: 'Arriving at destination facility', status: 'pending' },
      { date: '2026-06-23 10:00', location: 'London, UK', event: 'Out for delivery', status: 'pending' },
      { date: '2026-06-25 12:00', location: 'London, UK', event: 'Delivered', status: 'pending' }
    ]
  },
  'GL789012': {
    trackingNumber: 'GL789012',
    status: 'Delivered',
    statusCode: 'delivered',
    origin: 'Abuja, Nigeria',
    destination: 'New York, USA',
    service: 'Ocean Freight',
    estimatedDelivery: '2026-06-15',
    shipper: 'Global Exports Ltd',
    recipient: 'Jane Doe',
    weight: '2500 kg',
    dimensions: '240cm x 120cm x 120cm',
    timeline: [
      { date: '2026-05-20 09:00', location: 'Abuja, Nigeria', event: 'Shipment picked up', status: 'completed' },
      { date: '2026-05-21 11:00', location: 'Apapa Port, Lagos', event: 'Arrived at port of origin', status: 'completed' },
      { date: '2026-05-22 08:00', location: 'Apapa Port, Lagos', event: 'Customs clearance - Export', status: 'completed' },
      { date: '2026-05-23 14:00', location: 'Apapa Port, Lagos', event: 'Vessel departed', status: 'completed' },
      { date: '2026-06-10 06:00', location: 'Port Newark, NJ, USA', event: 'Arrived at destination port', status: 'completed' },
      { date: '2026-06-12 09:00', location: 'Port Newark, NJ, USA', event: 'Customs clearance - Import', status: 'completed' },
      { date: '2026-06-14 08:00', location: 'New York, USA', event: 'Out for delivery', status: 'completed' },
      { date: '2026-06-15 14:22', location: 'New York, USA', event: 'Delivered - Signed by J. DOE', status: 'completed' }
    ]
  },
  'GL345678': {
    trackingNumber: 'GL345678',
    status: 'Awaiting Customs',
    statusCode: 'customs',
    origin: 'Kano, Nigeria',
    destination: 'Amsterdam, Netherlands',
    service: 'Air Freight',
    estimatedDelivery: '2026-06-28',
    shipper: 'Nile Trading Co.',
    recipient: 'Hans Mueller',
    weight: '120 kg',
    dimensions: '80cm x 60cm x 50cm',
    timeline: [
      { date: '2026-06-17 10:00', location: 'Kano, Nigeria', event: 'Shipment picked up', status: 'completed' },
      { date: '2026-06-17 16:00', location: 'Kano, Nigeria', event: 'Processing at origin facility', status: 'completed' },
      { date: '2026-06-18 04:00', location: 'Lagos, Nigeria', event: 'Departed origin facility', status: 'completed' },
      { date: '2026-06-18 22:00', location: 'Schiphol Airport, Amsterdam', event: 'Arrived - Awaiting customs inspection', status: 'current' },
      { date: '2026-06-22 09:00', location: 'Amsterdam, Netherlands', event: 'Customs cleared - Out for delivery', status: 'pending' },
      { date: '2026-06-28 12:00', location: 'Amsterdam, Netherlands', event: 'Delivered', status: 'pending' }
    ]
  }
};

const track = async (trackingNumber) => {
  // Simulate async DB/API call
  await new Promise(resolve => setTimeout(resolve, 300));
  return demoShipments[trackingNumber] || null;
};

module.exports = { track };
