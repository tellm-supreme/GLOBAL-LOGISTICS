/* ═══════════════════════════════════════════════════════════════
   XPRESSGLOBE LOGISTICS — Main JavaScript
═══════════════════════════════════════════════════════════════ */

'use strict';

// ─── Navbar scroll effect ─────────────────────────────────────
const navbar = document.getElementById('navbar');
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  navbar.classList.toggle('scrolled', scrollY > 40);
  backToTop.classList.toggle('visible', scrollY > 400);

  // Active nav link highlighting
  document.querySelectorAll('section[id]').forEach(section => {
    const top = section.offsetTop - 100;
    const bottom = top + section.offsetHeight;
    const link = document.querySelector(`.nav-link[href="#${section.id}"]`);
    if (link) link.classList.toggle('active', scrollY >= top && scrollY < bottom);
  });
}, { passive: true });

// ─── Back to top ──────────────────────────────────────────────
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ─── Mobile nav toggle ────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');

hamburger.addEventListener('click', () => {
  const isOpen = mobileNav.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
});

// Close mobile nav on link click
mobileNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileNav.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

// ─── Smooth scroll for anchor links ──────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = navbar.offsetHeight + 16;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ─── Animated counters ────────────────────────────────────────
const animateCounter = (el) => {
  const target = parseInt(el.dataset.target, 10);
  const duration = 2000;
  const step = Math.ceil(target / (duration / 16));
  let current = 0;
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current.toLocaleString();
    if (current >= target) clearInterval(timer);
  }, 16);
};

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.count').forEach(el => counterObserver.observe(el));

// ─── Fade-in on scroll ────────────────────────────────────────
const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      fadeObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.service-card, .why-card, .testimonial-card, .t-feature').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  fadeObserver.observe(el);
});

// ─── Utility: API fetch wrapper ───────────────────────────────
const apiFetch = async (url, data) => {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
};

// ─── Utility: show form message ───────────────────────────────
const showMsg = (el, text, type) => {
  el.textContent = text;
  el.className = `form-message ${type}`;
};

// ─── Utility: toggle button loading state ────────────────────
const setLoading = (btn, loading) => {
  btn.querySelector('.btn-text').classList.toggle('hidden', loading);
  btn.querySelector('.btn-loading').classList.toggle('hidden', !loading);
  btn.disabled = loading;
};

// ─── Utility: simple field validation ────────────────────────
const t = (key, fallback) => (window.t ? window.t(key, fallback) : fallback);

const validateField = (input, errEl) => {
  const val = input.value.trim();
  if (input.required && !val) {
    errEl.textContent = t('js.requiredField', 'This field is required.');
    input.classList.add('input-error');
    return false;
  }
  if (input.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    errEl.textContent = t('js.invalidEmail', 'Please enter a valid email address.');
    input.classList.add('input-error');
    return false;
  }
  errEl.textContent = '';
  input.classList.remove('input-error');
  return true;
};

// Add input-error CSS
const style = document.createElement('style');
style.textContent = `.input-error { border-color: var(--error) !important; }`;
document.head.appendChild(style);

// ─── TRACKING ─────────────────────────────────────────────────
const renderTrackResult = (data) => {
  const statusLabels = {
    in_transit: t('js.statusInTransit', 'In Transit'),
    delivered: t('js.statusDelivered', 'Delivered'),
    customs: t('js.statusCustoms', 'Awaiting Customs'),
    pending: t('js.statusPending', 'Pending Pickup')
  };

  const timelineHTML = data.timeline.map(item => `
    <div class="timeline-item ${item.status}">
      <div class="timeline-dot ${item.status}"></div>
      <div class="timeline-content">
        <div class="timeline-event">${item.event}</div>
        <div class="timeline-meta"><i class="fas fa-map-marker-alt"></i> ${item.location} &nbsp;·&nbsp; <i class="fas fa-clock"></i> ${item.date}</div>
      </div>
    </div>
  `).join('');

  return `
    <div class="track-header">
      <h3><i class="fas fa-box"></i> ${t('js.shipmentHash', 'Shipment #')}${data.trackingNumber}</h3>
      <span class="track-status-badge status-${data.statusCode}">
        <i class="fas fa-circle" style="font-size:0.6rem"></i> ${statusLabels[data.statusCode] || data.status}
      </span>
    </div>
    <div class="track-meta">
      <div class="track-meta-item"><div class="label">${t('js.labelOrigin', 'Origin')}</div><div class="value">${data.origin}</div></div>
      <div class="track-meta-item"><div class="label">${t('js.labelDestination', 'Destination')}</div><div class="value">${data.destination}</div></div>
      <div class="track-meta-item"><div class="label">${t('js.labelService', 'Service')}</div><div class="value">${data.service}</div></div>
      <div class="track-meta-item"><div class="label">${t('js.labelEstDelivery', 'Est. Delivery')}</div><div class="value">${data.estimatedDelivery}</div></div>
      <div class="track-meta-item"><div class="label">${t('js.labelWeight', 'Weight')}</div><div class="value">${data.weight}</div></div>
      <div class="track-meta-item"><div class="label">${t('js.labelDimensions', 'Dimensions')}</div><div class="value">${data.dimensions}</div></div>
    </div>
    <div class="track-timeline">
      <h4><i class="fas fa-route"></i> ${t('js.shipmentTimeline', 'Shipment Timeline')}</h4>
      ${timelineHTML}
    </div>
  `;
};

const doTrack = async (trackingNumber, resultEl) => {
  if (!trackingNumber) return;
  resultEl.innerHTML = `<div style="padding:24px;text-align:center;color:var(--gray-600)"><i class="fas fa-spinner fa-spin fa-2x"></i><p style="margin-top:12px">${t('js.fetching', 'Fetching shipment details...')}</p></div>`;
  resultEl.classList.remove('hidden');

  try {
    const data = await apiFetch('/api/track', { trackingNumber });
    if (data.success) {
      resultEl.innerHTML = renderTrackResult(data.data);
    } else {
      resultEl.innerHTML = `<div style="padding:24px;text-align:center">
        <i class="fas fa-search fa-2x" style="color:var(--gray-600)"></i>
        <p style="margin-top:12px;color:var(--error);font-weight:600">${data.message}</p>
        <p style="font-size:0.88rem;color:var(--gray-600);margin-top:8px">${t('js.tryDemoNumbers', 'Try demo numbers: XG123456, XG789012, XG345678')}</p>
      </div>`;
    }
  } catch {
    resultEl.innerHTML = `<div style="padding:24px;text-align:center;color:var(--error)"><i class="fas fa-exclamation-circle fa-2x"></i><p style="margin-top:12px">${t('js.networkError', 'Network error. Please try again.')}</p></div>`;
  }
};

// Main tracking form
const trackForm = document.getElementById('trackForm');
const trackResult = document.getElementById('trackResult');
if (trackForm) {
  trackForm.addEventListener('submit', e => {
    e.preventDefault();
    const num = document.getElementById('trackingInput').value.trim();
    doTrack(num, trackResult);
  });
}

// Demo number buttons
document.querySelectorAll('.demo-num').forEach(btn => {
  btn.addEventListener('click', () => {
    const num = btn.dataset.num;
    document.getElementById('trackingInput').value = num;
    doTrack(num, trackResult);
    document.getElementById('tracking').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Hero quick track form
const heroTrackForm = document.getElementById('heroTrackForm');
if (heroTrackForm) {
  heroTrackForm.addEventListener('submit', e => {
    e.preventDefault();
    const num = heroTrackForm.querySelector('input').value.trim();
    if (num) {
      document.getElementById('trackingInput').value = num;
      document.getElementById('tracking').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => doTrack(num, trackResult), 600);
    }
  });
}

// ─── QUOTE FORM ───────────────────────────────────────────────
const quoteForm = document.getElementById('quoteForm');
if (quoteForm) {
  quoteForm.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('quoteBtn');
    const msgEl = document.getElementById('quoteMsg');

    // Validate
    const fields = [
      ['q-name', 'q-name-err'],
      ['q-email', 'q-email-err'],
      ['q-phone', 'q-phone-err'],
      ['q-type', 'q-type-err'],
      ['q-origin', 'q-origin-err'],
      ['q-dest', 'q-dest-err'],
      ['q-weight', 'q-weight-err']
    ];
    let valid = true;
    fields.forEach(([inputId, errId]) => {
      if (!validateField(document.getElementById(inputId), document.getElementById(errId))) valid = false;
    });
    if (!valid) return;

    setLoading(btn, true);
    msgEl.classList.add('hidden');

    const formData = {
      name: document.getElementById('q-name').value.trim(),
      email: document.getElementById('q-email').value.trim(),
      phone: document.getElementById('q-phone').value.trim(),
      shipmentType: document.getElementById('q-type').value,
      origin: document.getElementById('q-origin').value.trim(),
      destination: document.getElementById('q-dest').value.trim(),
      weight: document.getElementById('q-weight').value.trim(),
      description: document.getElementById('q-desc').value.trim()
    };

    try {
      const res = await apiFetch('/api/quote', formData);
      if (res.success) {
        showMsg(msgEl, `✅ ${res.message} (Reference: ${res.quoteId})`, 'success');
        quoteForm.reset();
      } else {
        showMsg(msgEl, res.message || 'Something went wrong. Please try again.', 'error');
      }
    } catch {
      showMsg(msgEl, t('js.networkErrorConn', 'Network error. Please check your connection and try again.'), 'error');
    } finally {
      setLoading(btn, false);
    }
  });
}

// ─── CONTACT FORM ─────────────────────────────────────────────
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('contactBtn');
    const msgEl = document.getElementById('contactMsg');

    const fields = [
      ['c-name', 'c-name-err'],
      ['c-email', 'c-email-err'],
      ['c-service', 'c-service-err'],
      ['c-message', 'c-message-err']
    ];
    let valid = true;
    fields.forEach(([inputId, errId]) => {
      if (!validateField(document.getElementById(inputId), document.getElementById(errId))) valid = false;
    });
    if (!valid) return;

    setLoading(btn, true);
    msgEl.classList.add('hidden');

    const formData = {
      name: document.getElementById('c-name').value.trim(),
      email: document.getElementById('c-email').value.trim(),
      phone: document.getElementById('c-phone').value.trim(),
      service: document.getElementById('c-service').value,
      message: document.getElementById('c-message').value.trim()
    };

    try {
      const res = await apiFetch('/api/contact', formData);
      if (res.success) {
        showMsg(msgEl, `✅ ${res.message} Your ticket ID: ${res.ticketId}`, 'success');
        contactForm.reset();
      } else {
        const errMsg = res.errors ? res.errors.map(e => e.msg).join(', ') : (res.message || 'Something went wrong.');
        showMsg(msgEl, errMsg, 'error');
      }
    } catch {
      showMsg(msgEl, t('js.networkErrorConn', 'Network error. Please check your connection and try again.'), 'error');
    } finally {
      setLoading(btn, false);
    }
  });
}

// ─── NEWSLETTER FORM ──────────────────────────────────────────
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', e => {
    e.preventDefault();
    const email = newsletterForm.querySelector('input').value.trim();
    const msgEl = document.getElementById('newsletterMsg');
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msgEl.textContent = `✅ ${t('js.subscribed', 'Subscribed! Thank you.')}`;
      msgEl.classList.remove('hidden');
      newsletterForm.reset();
    } else {
      msgEl.textContent = t('js.invalidEmailShort', 'Please enter a valid email.');
      msgEl.style.color = 'var(--error)';
      msgEl.classList.remove('hidden');
    }
  });
}

// ─── Footer year ──────────────────────────────────────────────
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
