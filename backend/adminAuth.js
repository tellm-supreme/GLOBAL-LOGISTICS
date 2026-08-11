const express = require('express');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many login attempts, please try again later.' }
});

// Constant-time password compare (both sides hashed to fixed-length digests first
// so timingSafeEqual never throws on a length mismatch).
const safeCompare = (a, b) => {
  const bufA = crypto.createHash('sha256').update(String(a)).digest();
  const bufB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(bufA, bufB);
};

const requireAuth = (req, res, next) => {
  if (req.session && req.session.isAdmin) return next();
  return res.status(401).json({ success: false, message: 'Authentication required.' });
};

router.post('/login', loginLimiter, [
  body('password').isString().notEmpty().withMessage('Password is required')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    console.error('ADMIN_PASSWORD is not set — admin login is disabled.');
    return res.status(503).json({ success: false, message: 'Admin login is not configured.' });
  }

  if (!safeCompare(req.body.password, adminPassword)) {
    return res.status(401).json({ success: false, message: 'Incorrect password.' });
  }

  req.session.isAdmin = true;
  res.json({ success: true });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ success: true });
  });
});

router.get('/me', (req, res) => {
  res.json({ success: true, authenticated: !!(req.session && req.session.isAdmin) });
});

module.exports = { router, requireAuth };
