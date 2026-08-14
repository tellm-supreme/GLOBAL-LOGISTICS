const nodemailer = require('nodemailer');

// ─── Create Transporter ───────────────────────────────────────────────────────
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

// ─── Send Contact Email ───────────────────────────────────────────────────────
const sendContactEmail = async ({ name, email, phone, service, message, ticketId }) => {
  // If SMTP not configured, log to console (dev mode)
  if (!process.env.SMTP_USER || process.env.SMTP_USER === 'your-email@gmail.com') {
    console.log('\n📧 [DEV MODE] Contact Email would be sent:');
    console.log({ ticketId, name, email, phone, service, message });
    return;
  }

  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"XpressGlobe Logistics Website" <${process.env.SMTP_USER}>`,
    to: process.env.COMPANY_EMAIL,
    subject: `[${ticketId}] New Inquiry from ${name} - ${service}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e0e0e0;border-radius:8px;overflow:hidden">
        <div style="background:#003366;padding:20px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:22px">XpressGlobe Logistics</h1>
          <p style="color:#4FC3F7;margin:5px 0 0">New Customer Inquiry</p>
        </div>
        <div style="padding:24px">
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px 0;font-weight:bold;color:#555;width:140px">Ticket ID:</td><td style="padding:8px 0;color:#003366;font-weight:bold">${ticketId}</td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;color:#555">Name:</td><td style="padding:8px 0">${name}</td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;color:#555">Email:</td><td style="padding:8px 0"><a href="mailto:${email}">${email}</a></td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;color:#555">Phone:</td><td style="padding:8px 0">${phone || 'Not provided'}</td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;color:#555">Service:</td><td style="padding:8px 0">${service}</td></tr>
          </table>
          <div style="margin-top:16px;padding:16px;background:#f5f5f5;border-radius:6px">
            <p style="margin:0;font-weight:bold;color:#555">Message:</p>
            <p style="margin:8px 0 0;color:#333;white-space:pre-wrap">${message}</p>
          </div>
          <p style="margin-top:20px;font-size:12px;color:#999">Sent from XpressGlobe Logistics website contact form.</p>
        </div>
      </div>
    `
  });
};

// ─── Send Auto Reply ──────────────────────────────────────────────────────────
const sendAutoReply = async ({ name, email, ticketId }) => {
  if (!process.env.SMTP_USER || process.env.SMTP_USER === 'your-email@gmail.com') {
    console.log(`📧 [DEV MODE] Auto-reply would be sent to: ${email}`);
    return;
  }

  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"XpressGlobe Logistics" <${process.env.SMTP_USER}>`,
    to: email,
    subject: `We received your inquiry [${ticketId}] - XpressGlobe Logistics`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e0e0e0;border-radius:8px;overflow:hidden">
        <div style="background:#003366;padding:28px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:24px">XpressGlobe Logistics</h1>
          <p style="color:#4FC3F7;margin:6px 0 0">Reliable Shipping Solutions Worldwide</p>
        </div>
        <div style="padding:28px">
          <p style="font-size:16px">Dear <strong>${name}</strong>,</p>
          <p>Thank you for contacting <strong>XpressGlobe Logistics</strong>. We have received your inquiry and assigned it the reference number: <strong style="color:#003366">${ticketId}</strong></p>
          <p>Our team will review your message and respond within <strong>24 hours</strong> during business days.</p>
          <div style="background:#f0f7ff;border-left:4px solid #003366;padding:16px;margin:20px 0;border-radius:4px">
            <p style="margin:0;font-weight:bold;color:#003366">Need urgent assistance?</p>
            <p style="margin:8px 0 0;color:#555">Call us: <a href="tel:+13055550142" style="color:#003366">+1 (305) 555-0142</a><br>Email: <a href="mailto:info@xpressglobelogistics.com" style="color:#003366">info@xpressglobelogistics.com</a></p>
          </div>
          <p style="color:#666;font-size:14px">Best regards,<br><strong>XpressGlobe Logistics Customer Support Team</strong></p>
        </div>
        <div style="background:#f5f5f5;padding:16px;text-align:center">
          <p style="margin:0;font-size:12px;color:#999">© ${new Date().getFullYear()} XpressGlobe Logistics. All rights reserved.</p>
        </div>
      </div>
    `
  });
};

// ─── Send Quote Request ───────────────────────────────────────────────────────
const sendQuoteRequest = async (data) => {
  if (!process.env.SMTP_USER || process.env.SMTP_USER === 'your-email@gmail.com') {
    console.log('\n📧 [DEV MODE] Quote request would be sent:');
    console.log(data);
    return;
  }

  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"XpressGlobe Logistics Website" <${process.env.SMTP_USER}>`,
    to: process.env.COMPANY_EMAIL,
    subject: `[${data.quoteId}] New Quote Request - ${data.shipmentType} from ${data.origin} to ${data.destination}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e0e0e0;border-radius:8px;overflow:hidden">
        <div style="background:#003366;padding:20px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:22px">XpressGlobe Logistics</h1>
          <p style="color:#4FC3F7;margin:5px 0 0">New Quote Request</p>
        </div>
        <div style="padding:24px">
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px 0;font-weight:bold;color:#555;width:160px">Quote ID:</td><td style="padding:8px 0;color:#003366;font-weight:bold">${data.quoteId}</td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;color:#555">Name:</td><td>${data.name}</td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;color:#555">Email:</td><td><a href="mailto:${data.email}">${data.email}</a></td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;color:#555">Phone:</td><td>${data.phone}</td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;color:#555">Origin:</td><td>${data.origin}</td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;color:#555">Destination:</td><td>${data.destination}</td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;color:#555">Shipment Type:</td><td>${data.shipmentType}</td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;color:#555">Weight:</td><td>${data.weight}</td></tr>
            ${data.description ? `<tr><td style="padding:8px 0;font-weight:bold;color:#555">Description:</td><td>${data.description}</td></tr>` : ''}
          </table>
        </div>
      </div>
    `
  });
};

module.exports = { sendContactEmail, sendAutoReply, sendQuoteRequest };
