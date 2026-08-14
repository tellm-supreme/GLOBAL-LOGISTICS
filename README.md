# 🚢 XpressGlobe Logistics — Website

A fully functional shipping company website built with Node.js + Express backend.

---

## 📦 Features
- Responsive, mobile-first design (Navy/Blue color scheme)
- Shipment tracking with timeline view, backed by a JSON data store
- Admin panel to create tracking numbers, update shipment status/location, and edit delivery timelines
- Multi-language site (English, Spanish, French, German) — switch with the selector in the top-right corner
- Contact form with email notification + auto-reply
- Quote request form
- Newsletter signup
- SEO optimised (meta tags, Open Graph, structured data, sitemap.xml, robots.txt)
- Rate limiting, session-based admin auth & security headers (Helmet.js)
- 404 page
- Animated counters, scroll effects, mobile nav

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Edit the `.env` file with your details:
```env
PORT=3000
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
COMPANY_EMAIL=info@yourcompany.com
SITE_URL=http://localhost:3000
ADMIN_PASSWORD=change-me-please
SESSION_SECRET=a-long-random-string
```

> **Gmail tip:** Use an [App Password](https://myaccount.google.com/apppasswords) (not your normal password).  
> Without SMTP configured, the site still works — forms just log to the console in dev mode.

> **Security:** Change `ADMIN_PASSWORD` and `SESSION_SECRET` before deploying — the admin panel at `/admin` is protected only by that password.

### 3. Run the server
```bash
# Development (auto-restarts on file changes)
npm run dev

# Production
npm start
```

### 4. Open in browser
```
http://localhost:3000
```

---

## 📂 Project Structure
```
xpressglobe-logistics/
├── server.js              # Express app entry point
├── .env                   # Environment variables (edit this)
├── package.json
├── backend/
│   ├── routes.js          # Public API endpoints (/api/contact, /api/quote, /api/track)
│   ├── adminAuth.js       # Admin login/logout/session middleware
│   ├── adminRoutes.js     # Admin API endpoints (/admin/api/shipments)
│   ├── emailService.js    # Nodemailer email functions
│   ├── trackingService.js # Public-facing tracking lookup
│   ├── shipmentStore.js   # JSON-backed shipment CRUD (replace with a DB in production)
│   └── data/shipments.json # Shipment records
├── public/
│   ├── index.html         # Main website page
│   ├── 404.html           # Error page
│   ├── css/style.css      # All styles
│   ├── js/main.js         # All frontend JavaScript
│   ├── js/i18n.js         # Language switcher engine
│   ├── i18n/*.json        # Translated site copy (en, es, fr, de)
│   ├── admin/             # Admin panel (login + shipment dashboard)
│   └── images/            # Favicon and images
└── uploads/               # File uploads directory
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/contact` | Submit contact form |
| POST | `/api/quote` | Submit quote request |
| POST | `/api/track` | Track a shipment |
| GET | `/api/health` | Health check |
| GET | `/sitemap.xml` | XML sitemap |
| GET | `/robots.txt` | Robots file |
| POST | `/admin/api/auth/login` | Admin login (sets session cookie) |
| POST | `/admin/api/auth/logout` | Admin logout |
| GET | `/admin/api/auth/me` | Check current admin session |
| GET | `/admin/api/shipments` | List all shipments *(admin only)* |
| POST | `/admin/api/shipments` | Create a shipment *(admin only)* |
| PUT | `/admin/api/shipments/:trackingNumber` | Update a shipment *(admin only)* |
| DELETE | `/admin/api/shipments/:trackingNumber` | Delete a shipment *(admin only)* |

---

## 🧪 Demo Tracking Numbers
Try these in the tracking form:
- `GL123456` — In Transit (Miami → London)
- `GL789012` — Delivered (Newark → Rotterdam)
- `GL345678` — Awaiting Customs (Chicago → Amsterdam)

---

## 🛠 Admin Panel

Visit `/admin` to sign in with the password from `ADMIN_PASSWORD` in `.env`. From the dashboard you can create new tracking numbers, edit origin/destination/status/weight/dimensions, and add or remove timeline events for any shipment. Changes are saved to `backend/data/shipments.json` and are reflected immediately in the public tracking form.

## 🌍 Languages

The selector in the top-right corner switches the whole site between English, Spanish, French, and German using `public/js/i18n.js` and the dictionaries in `public/i18n/`. To add a language, duplicate `public/i18n/en.json`, translate the values, add the language code to `I18N_SUPPORTED` in `public/js/i18n.js`, and add an `<option>` to the `#langSelect` element in `public/index.html`.

---

## 🔧 Customisation

### Change company details
Edit `public/index.html` and `public/i18n/*.json` — search for "XpressGlobe Logistics", phone numbers, email, and address.

### Manage tracking data
Use the admin panel at `/admin`, or edit `backend/data/shipments.json` directly. For production scale, replace `backend/shipmentStore.js` with a real database.

### Change colors
Edit the CSS variables at the top of `public/css/style.css`:
```css
:root {
  --navy:  #003366;  /* Primary dark blue */
  --blue:  #0066CC;  /* Mid blue */
  --sky:   #4FC3F7;  /* Accent light blue */
  --gold:  #F9A825;  /* CTA accent gold */
}
```

### Deploy to production
1. Set `NODE_ENV=production` in `.env`
2. Update `SITE_URL` to your domain
3. Use a process manager: `npm install -g pm2 && pm2 start server.js`
4. Put Nginx in front for HTTPS

---

## 📄 License
MIT — free to use and modify.
