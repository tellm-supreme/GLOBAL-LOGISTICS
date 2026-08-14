/* ═══════════════════════════════════════════════════════════════
   XPRESSGLOBE LOGISTICS — Admin Panel JavaScript
═══════════════════════════════════════════════════════════════ */

'use strict';

const STATUS_LABELS = {
  pending: 'Pending Pickup',
  in_transit: 'In Transit',
  customs: 'Awaiting Customs',
  delivered: 'Delivered'
};

const loginView = document.getElementById('loginView');
const dashboardView = document.getElementById('dashboardView');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const shipmentsTbody = document.getElementById('shipmentsTbody');
const listMsg = document.getElementById('listMsg');

const editorOverlay = document.getElementById('editorOverlay');
const editorTitle = document.getElementById('editorTitle');
const shipmentForm = document.getElementById('shipmentForm');
const editorMsg = document.getElementById('editorMsg');
const timelineRows = document.getElementById('timelineRows');
const deleteShipmentBtn = document.getElementById('deleteShipmentBtn');

// ─── API helper ─────────────────────────────────────────────────
const api = async (url, options = {}) => {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    showLogin();
    throw new Error('Not authenticated');
  }
  return { ok: res.ok, status: res.status, data };
};

const showBanner = (el, text, type) => {
  el.textContent = text;
  el.className = `admin-banner ${type}`;
  el.classList.remove('hidden');
};

// ─── Auth / view switching ──────────────────────────────────────
const showLogin = () => {
  loginView.classList.remove('hidden');
  dashboardView.classList.add('hidden');
};

const showDashboard = () => {
  loginView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
  loadShipments();
};

const checkAuth = async () => {
  try {
    const { data } = await api('/admin/api/auth/me');
    if (data.authenticated) showDashboard();
    else showLogin();
  } catch {
    showLogin();
  }
};

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.classList.add('hidden');
  loginBtn.disabled = true;
  loginBtn.textContent = 'Signing in…';

  try {
    const password = document.getElementById('loginPassword').value;
    const { ok, data } = await api('/admin/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password })
    });
    if (ok) {
      loginForm.reset();
      showDashboard();
    } else {
      loginError.textContent = data.message || 'Login failed.';
      loginError.classList.remove('hidden');
    }
  } catch {
    loginError.textContent = 'Network error. Please try again.';
    loginError.classList.remove('hidden');
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = 'Sign In';
  }
});

logoutBtn.addEventListener('click', async () => {
  try { await api('/admin/api/auth/logout', { method: 'POST' }); } catch {}
  showLogin();
});

// ─── Shipment list ───────────────────────────────────────────────
let shipmentsCache = [];

const loadShipments = async () => {
  shipmentsTbody.innerHTML = `<tr><td colspan="7" class="admin-empty">Loading shipments…</td></tr>`;
  try {
    const { data } = await api('/admin/api/shipments');
    shipmentsCache = data.data || [];
    renderShipments();
  } catch {
    shipmentsTbody.innerHTML = `<tr><td colspan="7" class="admin-empty">Failed to load shipments.</td></tr>`;
  }
};

const renderShipments = () => {
  if (!shipmentsCache.length) {
    shipmentsTbody.innerHTML = `<tr><td colspan="7" class="admin-empty">No shipments yet. Create one to get started.</td></tr>`;
    return;
  }
  shipmentsTbody.innerHTML = shipmentsCache.map(s => `
    <tr>
      <td><strong>${escapeHtml(s.trackingNumber)}</strong></td>
      <td><span class="admin-status-pill admin-status-${s.statusCode}">${escapeHtml(STATUS_LABELS[s.statusCode] || s.status)}</span></td>
      <td>${escapeHtml(s.origin)}</td>
      <td>${escapeHtml(s.destination)}</td>
      <td>${escapeHtml(s.service)}</td>
      <td>${escapeHtml(s.estimatedDelivery || '—')}</td>
      <td class="admin-row-actions">
        <button class="admin-btn admin-btn-outline admin-btn-sm" data-edit="${escapeHtml(s.trackingNumber)}">Edit</button>
      </td>
    </tr>
  `).join('');

  shipmentsTbody.querySelectorAll('[data-edit]').forEach(btn => {
    btn.addEventListener('click', () => openEditor(btn.dataset.edit));
  });
};

const escapeHtml = (str) => String(str ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// ─── Timeline row editor ─────────────────────────────────────────
const addTimelineRow = (row = {}) => {
  const div = document.createElement('div');
  div.className = 'admin-timeline-row';
  div.innerHTML = `
    <input type="text" class="tl-date" placeholder="YYYY-MM-DD HH:mm" value="${escapeHtml(row.date || '')}" />
    <input type="text" class="tl-location" placeholder="Location" value="${escapeHtml(row.location || '')}" />
    <input type="text" class="tl-event" placeholder="Event description" value="${escapeHtml(row.event || '')}" />
    <select class="tl-status">
      <option value="completed" ${row.status === 'completed' ? 'selected' : ''}>Completed</option>
      <option value="current" ${row.status === 'current' ? 'selected' : ''}>Current</option>
      <option value="pending" ${!row.status || row.status === 'pending' ? 'selected' : ''}>Pending</option>
    </select>
    <button type="button" class="admin-timeline-remove" aria-label="Remove event">&times;</button>
  `;
  div.querySelector('.admin-timeline-remove').addEventListener('click', () => div.remove());
  timelineRows.appendChild(div);
};

document.getElementById('addTimelineRow').addEventListener('click', () => addTimelineRow());

const getTimelineFromForm = () =>
  Array.from(timelineRows.querySelectorAll('.admin-timeline-row')).map(row => ({
    date: row.querySelector('.tl-date').value.trim(),
    location: row.querySelector('.tl-location').value.trim(),
    event: row.querySelector('.tl-event').value.trim(),
    status: row.querySelector('.tl-status').value
  })).filter(r => r.location || r.event);

// ─── Editor modal ─────────────────────────────────────────────────
let editingTrackingNumber = null;

const openEditor = (trackingNumber) => {
  editorMsg.classList.add('hidden');
  timelineRows.innerHTML = '';
  shipmentForm.reset();

  const shipment = trackingNumber ? shipmentsCache.find(s => s.trackingNumber === trackingNumber) : null;
  editingTrackingNumber = shipment ? shipment.trackingNumber : null;

  editorTitle.textContent = shipment ? `Edit Shipment ${shipment.trackingNumber}` : 'New Shipment';
  deleteShipmentBtn.classList.toggle('hidden', !shipment);

  if (shipment) {
    document.getElementById('f-origin').value = shipment.origin || '';
    document.getElementById('f-destination').value = shipment.destination || '';
    document.getElementById('f-service').value = shipment.service || '';
    document.getElementById('f-statusCode').value = shipment.statusCode || 'pending';
    document.getElementById('f-estimatedDelivery').value = shipment.estimatedDelivery || '';
    document.getElementById('f-weight').value = shipment.weight || '';
    document.getElementById('f-shipper').value = shipment.shipper || '';
    document.getElementById('f-recipient').value = shipment.recipient || '';
    document.getElementById('f-dimensions').value = shipment.dimensions || '';
    (shipment.timeline || []).forEach(addTimelineRow);
  }
  if (!shipment) addTimelineRow();

  editorOverlay.classList.remove('hidden');
};

const closeEditor = () => {
  editorOverlay.classList.add('hidden');
  editingTrackingNumber = null;
};

document.getElementById('newShipmentBtn').addEventListener('click', () => openEditor(null));
document.getElementById('editorClose').addEventListener('click', closeEditor);
document.getElementById('editorCancel').addEventListener('click', closeEditor);
editorOverlay.addEventListener('click', (e) => { if (e.target === editorOverlay) closeEditor(); });

shipmentForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const saveBtn = document.getElementById('saveShipmentBtn');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving…';

  const payload = {
    origin: document.getElementById('f-origin').value.trim(),
    destination: document.getElementById('f-destination').value.trim(),
    service: document.getElementById('f-service').value,
    statusCode: document.getElementById('f-statusCode').value,
    estimatedDelivery: document.getElementById('f-estimatedDelivery').value,
    weight: document.getElementById('f-weight').value.trim(),
    shipper: document.getElementById('f-shipper').value.trim(),
    recipient: document.getElementById('f-recipient').value.trim(),
    dimensions: document.getElementById('f-dimensions').value.trim(),
    timeline: getTimelineFromForm()
  };

  try {
    const url = editingTrackingNumber
      ? `/admin/api/shipments/${editingTrackingNumber}`
      : '/admin/api/shipments';
    const { ok, data } = await api(url, {
      method: editingTrackingNumber ? 'PUT' : 'POST',
      body: JSON.stringify(payload)
    });

    if (ok) {
      const msg = editingTrackingNumber
        ? 'Shipment updated.'
        : `Shipment created: ${data.data.trackingNumber}`;
      closeEditor();
      showBanner(listMsg, msg, 'success');
      loadShipments();
    } else {
      const errMsg = data.errors ? data.errors.map(e => e.msg).join(', ') : (data.message || 'Save failed.');
      showBanner(editorMsg, errMsg, 'error');
    }
  } catch {
    showBanner(editorMsg, 'Network error. Please try again.', 'error');
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Shipment';
  }
});

deleteShipmentBtn.addEventListener('click', async () => {
  if (!editingTrackingNumber) return;
  if (!confirm(`Delete shipment ${editingTrackingNumber}? This cannot be undone.`)) return;

  try {
    const { ok, data } = await api(`/admin/api/shipments/${editingTrackingNumber}`, { method: 'DELETE' });
    if (ok) {
      closeEditor();
      showBanner(listMsg, 'Shipment deleted.', 'success');
      loadShipments();
    } else {
      showBanner(editorMsg, data.message || 'Delete failed.', 'error');
    }
  } catch {
    showBanner(editorMsg, 'Network error. Please try again.', 'error');
  }
});

// ─── Init ────────────────────────────────────────────────────────
checkAuth();
