const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const emailService = require('./emailService');
const trackingService = require('./trackingService');

// ─── Validation Helpers ───────────────────────────────────────────────────────
const handleValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  return null;
};

// ─── POST /api/contact ───────────────────────────────────────────────────────
router.post('/contact', [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').optional().trim().isLength({ max: 20 }),
  body('service').trim().notEmpty().withMessage('Please select a service'),
  body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 2000 })
], async (req, res) => {
  const validationError = handleValidation(req, res);
  if (validationError) return;

  try {
    const { name, email, phone, service, message } = req.body;
    const ticketId = `XG-${Date.now().toString().slice(-6)}`;

    await emailService.sendContactEmail({ name, email, phone, service, message, ticketId });
    await emailService.sendAutoReply({ name, email, ticketId });

    res.json({
      success: true,
      message: 'Your inquiry has been received. We\'ll respond within 24 hours.',
      ticketId
    });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ success: false, message: 'Failed to send message. Please try again.' });
  }
});

// ─── POST /api/quote ─────────────────────────────────────────────────────────
router.post('/quote', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('origin').trim().notEmpty().withMessage('Origin is required'),
  body('destination').trim().notEmpty().withMessage('Destination is required'),
  body('shipmentType').trim().notEmpty().withMessage('Shipment type is required'),
  body('weight').trim().notEmpty().withMessage('Weight is required'),
  body('description').trim().optional().isLength({ max: 1000 })
], async (req, res) => {
  const validationError = handleValidation(req, res);
  if (validationError) return;

  try {
    const quoteData = req.body;
    const quoteId = `QT-${Date.now().toString().slice(-6)}`;

    await emailService.sendQuoteRequest({ ...quoteData, quoteId });

    res.json({
      success: true,
      message: 'Quote request submitted! Our team will contact you within 2 hours.',
      quoteId
    });
  } catch (error) {
    console.error('Quote form error:', error);
    res.status(500).json({ success: false, message: 'Failed to submit quote. Please try again.' });
  }
});

// ─── POST /api/track ─────────────────────────────────────────────────────────
router.post('/track', [
  body('trackingNumber').trim().notEmpty().withMessage('Tracking number is required')
    .matches(/^[A-Za-z0-9\-]+$/).withMessage('Invalid tracking number format')
], async (req, res) => {
  const validationError = handleValidation(req, res);
  if (validationError) return;

  try {
    const { trackingNumber } = req.body;
    const result = await trackingService.track(trackingNumber.toUpperCase());

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Tracking number not found. Please verify and try again.'
      });
    }

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Tracking error:', error);
    res.status(500).json({ success: false, message: 'Tracking service unavailable. Please try again.' });
  }
});

// ─── GET /api/health ─────────────────────────────────────────────────────────
router.get('/health', (req, res) => {
  res.json({ success: true, status: 'operational', timestamp: new Date().toISOString() });
});

module.exports = router;
