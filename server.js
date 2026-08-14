require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.SESSION_SECRET) {
  console.warn('⚠️  SESSION_SECRET is not set in .env — using an insecure default. Set it before deploying.');
}

// ─── Security & Performance Middleware ───────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"]
    }
  }
}));

// ─── Rate Limiting ───────────────────────────────────────────────────────────
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, message: 'Too many requests, please try again later.' }
});

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many form submissions, please try again later.' }
});

app.use(generalLimiter);

// ─── Body Parsing ────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Sessions (admin auth) ───────────────────────────────────────────────────
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-only-insecure-secret-change-me',
  name: 'connect.sid',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 4 * 60 * 60 * 1000 // 4 hours
  }
}));

// ─── Static Files ────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0,
  etag: true
}));

// ─── View Engine ─────────────────────────────────────────────────────────────
app.set('view engine', 'html');
app.engine('html', require('fs').readFile);

// ─── Routes ──────────────────────────────────────────────────────────────────
const apiRoutes = require('./backend/routes');
app.use('/api', formLimiter, apiRoutes);

const { router: adminAuthRoutes } = require('./backend/adminAuth');
const adminApiRoutes = require('./backend/adminRoutes');
app.use('/admin/api/auth', adminAuthRoutes);
app.use('/admin/api', adminApiRoutes);

// ─── Sitemap ─────────────────────────────────────────────────────────────────
app.get('/sitemap.xml', (req, res) => {
  const siteUrl = process.env.SITE_URL || `http://localhost:${PORT}`;
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${siteUrl}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>${siteUrl}/#services</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>${siteUrl}/#tracking</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>${siteUrl}/#about</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>${siteUrl}/#contact</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
</urlset>`;
  res.set('Content-Type', 'application/xml');
  res.send(sitemap);
});

// ─── Robots.txt ──────────────────────────────────────────────────────────────
app.get('/robots.txt', (req, res) => {
  const siteUrl = process.env.SITE_URL || `http://localhost:${PORT}`;
  res.set('Content-Type', 'text/plain');
  res.send(`User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml`);
});

// ─── Main Page ───────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

// ─── Error Handler ───────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 XpressGlobe Logistics server running on http://localhost:${PORT}`);
  console.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`\nPress Ctrl+C to stop the server\n`);
});
