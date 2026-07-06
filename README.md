# 🚢 Global Logistics — Website

A fully functional shipping company website built with Node.js + Express backend.

---

## 📦 Features
- Responsive, mobile-first design (Navy/Blue color scheme)
- Shipment tracking with timeline view (demo data included)
- Contact form with email notification + auto-reply
- Quote request form
- Newsletter signup
- SEO optimised (meta tags, Open Graph, structured data, sitemap.xml, robots.txt)
- Rate limiting & security headers (Helmet.js)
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
```

> **Gmail tip:** Use an [App Password](https://myaccount.google.com/apppasswords) (not your normal password).  
> Without SMTP configured, the site still works — forms just log to the console in dev mode.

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
global-logistics/
├── server.js              # Express app entry point
├── .env                   # Environment variables (edit this)
├── package.json
├── backend/
│   ├── routes.js          # API endpoints (/api/contact, /api/quote, /api/track)
│   ├── emailService.js    # Nodemailer email functions
│   └── trackingService.js # Tracking data (replace with DB in production)
├── public/
│   ├── index.html         # Main website page
│   ├── 404.html           # Error page
│   ├── css/style.css      # All styles
│   ├── js/main.js         # All frontend JavaScript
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

---

## 🧪 Demo Tracking Numbers
Try these in the tracking form:
- `GL123456` — In Transit (Lagos → London)
- `GL789012` — Delivered (Abuja → New York)
- `GL345678` — Awaiting Customs (Kano → Amsterdam)

---

## 🔧 Customisation

### Change company details
Edit `public/index.html` — search for "Global Logistics", phone numbers, email, and address.

### Add real tracking data
Edit `backend/trackingService.js` — replace the `demoShipments` object with a real database call.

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
