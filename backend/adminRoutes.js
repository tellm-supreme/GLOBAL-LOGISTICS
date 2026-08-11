const express = require('express');
const { body, validationResult } = require('express-validator');
const shipmentStore = require('./shipmentStore');
const { requireAuth } = require('./adminAuth');

const router = express.Router();

router.use(requireAuth);

const VALID_STATUS_CODES = ['pending', 'in_transit', 'customs', 'delivered'];
const VALID_TIMELINE_STATUSES = ['completed', 'current', 'pending'];

const handleValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return false;
  }
  return true;
};

const shipmentValidators = [
  body('origin').trim().notEmpty().withMessage('Origin is required'),
  body('destination').trim().notEmpty().withMessage('Destination is required'),
  body('service').trim().notEmpty().withMessage('Service is required'),
  body('statusCode').isIn(VALID_STATUS_CODES).withMessage('Invalid status'),
  body('estimatedDelivery').optional({ checkFalsy: true }).isString(),
  body('shipper').optional({ checkFalsy: true }).isString(),
  body('recipient').optional({ checkFalsy: true }).isString(),
  body('weight').optional({ checkFalsy: true }).isString(),
  body('dimensions').optional({ checkFalsy: true }).isString(),
  body('timeline').optional().isArray(),
  body('timeline.*.date').optional().isString(),
  body('timeline.*.location').optional().isString(),
  body('timeline.*.event').optional().isString(),
  body('timeline.*.status').optional().isIn(VALID_TIMELINE_STATUSES)
];

// ─── GET /admin/api/shipments ─────────────────────────────────────────────────
router.get('/shipments', (req, res) => {
  res.json({ success: true, data: shipmentStore.list() });
});

// ─── GET /admin/api/shipments/:trackingNumber ────────────────────────────────
router.get('/shipments/:trackingNumber', (req, res) => {
  const shipment = shipmentStore.get(req.params.trackingNumber);
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  res.json({ success: true, data: shipment });
});

// ─── POST /admin/api/shipments ───────────────────────────────────────────────
router.post('/shipments', shipmentValidators, (req, res) => {
  if (!handleValidation(req, res)) return;
  const shipment = shipmentStore.create(req.body);
  res.status(201).json({ success: true, data: shipment });
});

// ─── PUT /admin/api/shipments/:trackingNumber ────────────────────────────────
router.put('/shipments/:trackingNumber', shipmentValidators, (req, res) => {
  if (!handleValidation(req, res)) return;
  const shipment = shipmentStore.update(req.params.trackingNumber, req.body);
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  res.json({ success: true, data: shipment });
});

// ─── DELETE /admin/api/shipments/:trackingNumber ─────────────────────────────
router.delete('/shipments/:trackingNumber', (req, res) => {
  const removed = shipmentStore.remove(req.params.trackingNumber);
  if (!removed) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  res.json({ success: true });
});

module.exports = router;
