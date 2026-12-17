const express = require('express');
const path = require('path');
const QRCode = require('qrcode');
const { loadEnv } = require('./env');
loadEnv();

const { PLANS, readDb, writeDb, appendLog, ensureDb } = require('./db');
const {
  calculateMetrics,
  processReviewSubmission,
  processBillingWebhook,
  createPaymentRequest,
  approvePaymentRequest,
  runAutonomousCycle,
  startScheduler
} = require('./automation');
const { processTelegramUpdate, startTelegramBot } = require('./telegram-bot');
const { getGeminiConfig, generateReviewReply, generateSocialPost } = require('./gemini');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

// CORS for embeddable widget and public APIs
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,x-admin-key');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

function getAdminKey() {
  return (process.env.ADMIN_KEY || 'trustloop-admin-2026').trim();
}

function requireAdmin(req, res, next) {
  const key = (req.headers['x-admin-key'] || req.query.key || '').trim();
  if (!key || key !== getAdminKey()) {
    return res.status(401).json({ error: 'Ruxsat yoʻq (Admin kaliti notoʻgʻri).' });
  }
  next();
}

// Serve static files
app.use(express.static(path.join(__dirname, '..', 'public')));

// Health endpoint for uptime monitoring & Docker/Render self-healing
app.get('/health', (req, res) => {
  ensureDb();
  res.json({
    status: 'ok',
    service: 'trustloop-saas',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// Founder Admin login verification
app.post('/api/admin/login', (req, res) => {
  const key = String((req.body && req.body.key) || '').trim();
  if (!key || key !== getAdminKey()) {
    return res.status(401).json({ ok: false, error: 'Admin kaliti notoʻgʻri' });
  }
  res.json({ ok: true });
});

// Overview metrics & plans (Founder Admin only)
app.get('/api/metrics', requireAdmin, (req, res) => {
  const db = readDb();
  res.json({
    plans: PLANS,
    metrics: calculateMetrics(db),
    workspaces: db.workspaces,
    paymentRequests: db.paymentRequests,
    referrals: db.referrals,
    automationLogs: db.automationLogs.slice(0, 20),
    billingEvents: db.billingEvents.slice(0, 15),
    invites: db.invites.slice(0, 20)
  });
});

// List workspaces (Founder Admin only)
app.get('/api/workspaces', requireAdmin, (req, res) => {
  const db = readDb();
  res.json({ workspaces: db.workspaces });
});

// Self-serve workspace creation (Zero-touch onboarding)
app.post('/api/workspaces', (req, res) => {
  const { name, category, ownerEmail, plan = 'free', externalReviewUrl, brandColor, referredBy } = req.body || {};
  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ error: 'Biznes nomini kiriting (kamida 2 ta belgi).' });
  }

  const db = readDb();
  const baseSlug = String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'biznes';

  let slug = baseSlug;
  let counter = 1;
  while (db.workspaces.some((w) => w.slug === slug)) {
    slug = `${baseSlug}-${counter++}`;
  }

  const referrer = referredBy
    ? db.workspaces.find((w) => w.slug === referredBy || w.referralCode === referredBy)
    : null;

  const selectedPlan = PLANS[plan] ? plan : 'free';
  const workspace = {
    id: 'ws_' + Date.now(),
    slug,
    name: String(name).trim().slice(0, 80),
    category: String(category || 'Xizmat koʻrsatish').trim().slice(0, 60),
    ownerEmail: String(ownerEmail || 'owner@example.com').trim().slice(0, 100),
    plan: selectedPlan,
    subscriptionStatus: 'active',
    externalReviewUrl: String(externalReviewUrl || `https://maps.google.com/?q=${encodeURIComponent(name)}`).trim(),
    brandColor: /^#[0-9a-fA-F]{6}$/.test(brandColor || '') ? brandColor : '#4F46E5',
    createdAt: new Date().toISOString(),
    widgetViews: 0,
    referralCode: slug,
    referredBy: referrer ? referrer.slug : null,
    referralCreditsUsd: 0
  };

  db.workspaces.unshift(workspace);
  if (referrer) {
    db.referrals.unshift({
      id: 'ref_' + Date.now(),
      referrerSlug: referrer.slug,
      referredSlug: workspace.slug,
      referredName: workspace.name,
      status: 'signed_up',
      rewardUsd: 0,
      createdAt: new Date().toISOString()
    });
  }
  appendLog(
    db,
    'SELF_SERVE_SIGNUP',
    `Yangi biznes avtonom roʻyxatdan oʻtdi: ${workspace.name} (${PLANS[selectedPlan].name})${referrer ? ` • Taklif qiluvchi: ${referrer.name}` : ''}.`
  );
  writeDb(db);

  res.status(201).json({
    workspace,
    collectorUrl: `/collect.html?w=${workspace.slug}`,
    referralUrl: `/?ref=${workspace.referralCode}`,
    embedSnippet: `<script src="${process.env.APP_URL || ''}/widget.js" data-workspace="${workspace.slug}" data-theme="light" async></script>`
  });
});

// Get workspace + reviews + referrals + ROI for dashboard or collector
app.get('/api/workspaces/:slug', (req, res) => {
  const db = readDb();
  const ws = db.workspaces.find((w) => w.slug === req.params.slug);
  if (!ws) {
    return res.status(404).json({ error: 'Workspace topilmadi' });
  }
  const reviews = db.reviews.filter((r) => r.workspaceSlug === ws.slug);
  const referrals = db.referrals.filter((r) => r.referrerSlug === ws.slug);
  const pendingPayments = db.paymentRequests.filter((p) => p.workspaceSlug === ws.slug && p.status === 'pending');
  const shieldedCount = reviews.filter((r) => r.status === 'private_alert').length;
  res.json({
    workspace: ws,
    reviews,
    referrals,
    pendingPayments,
    roi: {
      widgetViews: ws.widgetViews || 0,
      shieldedNegativeReviews: shieldedCount,
      estimatedSavedRevenueUsd: shieldedCount * 250 + Math.round((ws.widgetViews || 0) * 0.03)
    },
    planDetails: PLANS[ws.plan] || PLANS.free
  });
});

// Generate scannable QR code for reception/table poster
app.get('/api/qr/:slug', async (req, res) => {
  const db = readDb();
  const ws = db.workspaces.find((w) => w.slug === req.params.slug);
  if (!ws) return res.status(404).json({ error: 'Workspace topilmadi' });
  const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  const collectorUrl = `${origin}/collect.html?w=${ws.slug}`;
  const dataUrl = await QRCode.toDataURL(collectorUrl, { width: 320, margin: 2 });
  res.json({ collectorUrl, dataUrl });
});

// Public payment channels configured by founder in .env
app.get('/api/payment-config', (req, res) => {
  res.json({
    cardNumber: (process.env.PAYMENT_CARD_NUMBER || '').trim(),
    cardHolder: (process.env.PAYMENT_CARD_HOLDER || '').trim(),
    paymeUrl: (process.env.PAYME_CHECKOUT_URL || '').trim(),
    clickUrl: (process.env.CLICK_CHECKOUT_URL || '').trim(),
    stripeProLink: (process.env.STRIPE_PRO_LINK || '').trim(),
    stripeAgencyLink: (process.env.STRIPE_AGENCY_LINK || '').trim()
  });
});

// Customer submits payment confirmation -> founder gets Telegram alert with /approve <id>
app.post('/api/payments/request', async (req, res) => {
  try {
    const db = readDb();
    const { workspaceSlug, plan, method, contact, note } = req.body || {};
    if (!workspaceSlug) return res.status(400).json({ error: 'workspaceSlug majburiy' });
    const reqObj = await createPaymentRequest(db, { workspaceSlug, plan, method, contact, note });
    writeDb(db);
    res.status(201).json({ ok: true, paymentRequest: reqObj });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// Approve pending payment request (Founder Admin UI or Telegram /approve)
app.post('/api/payments/:id/approve', requireAdmin, async (req, res) => {
  try {
    const db = readDb();
    const result = await approvePaymentRequest(db, req.params.id);
    writeDb(db);
    res.json({ ok: true, ...result, metrics: calculateMetrics(db).current });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// Public widget feed (tracks views & viral badge impressions)
app.get('/api/widget/:slug', (req, res) => {
  const db = readDb();
  const ws = db.workspaces.find((w) => w.slug === req.params.slug);
  if (!ws) {
    return res.status(404).json({ error: 'Workspace topilmadi' });
  }

  const plan = PLANS[ws.plan] || PLANS.free;
  const approved = db.reviews
    .filter((r) => r.workspaceSlug === ws.slug && r.status === 'approved')
    .slice(0, plan.maxReviews);

  ws.widgetViews = (ws.widgetViews || 0) + 1;
  db.meta.totalWidgetLoads = (db.meta.totalWidgetLoads || 0) + 1;
  if (!plan.removeBranding) {
    db.meta.totalViralBadgeViews = (db.meta.totalViralBadgeViews || 0) + 1;
  }
  writeDb(db);

  const avgRating = approved.length
    ? Number((approved.reduce((acc, r) => acc + r.rating, 0) / approved.length).toFixed(1))
    : 5.0;

  res.json({
    workspace: {
      slug: ws.slug,
      name: ws.name,
      category: ws.category,
      brandColor: ws.brandColor,
      showPoweredBy: !plan.removeBranding
    },
    stats: {
      averageRating: avgRating,
      count: approved.length
    },
    reviews: approved
  });
});

// Submit a review (Smart Reputation Router)
app.post('/api/reviews', async (req, res) => {
  try {
    const db = readDb();
    const { workspaceSlug, customerName, customerRole, rating, text } = req.body || {};
    if (!workspaceSlug || !text) {
      return res.status(400).json({ error: 'workspaceSlug va sharh matni majburiy.' });
    }
    const result = await processReviewSubmission(db, {
      workspaceSlug,
      customerName,
      customerRole,
      rating,
      text
    });
    writeDb(db);
    res.status(201).json(result);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// Moderate review status
app.patch('/api/reviews/:id', (req, res) => {
  const db = readDb();
  const rev = db.reviews.find((r) => r.id === req.params.id);
  if (!rev) {
    return res.status(404).json({ error: 'Sharh topilmadi' });
  }
  const { status } = req.body || {};
  if (['approved', 'private_alert', 'archived'].includes(status)) {
    rev.status = status;
    appendLog(db, 'REVIEW_MODERATED', `Sharh (${rev.customerName}) holati "${status}" ga oʻzgartirildi.`);
    writeDb(db);
  }
  res.json({ review: rev });
});

// Gemini AI status
app.get('/api/ai/status', (req, res) => {
  const cfg = getGeminiConfig();
  res.json({ enabled: cfg.enabled, model: cfg.model });
});

// Gemini AI: Generate customer reply for any review
app.post('/api/reviews/:id/ai-reply', async (req, res) => {
  const db = readDb();
  const rev = db.reviews.find((r) => r.id === req.params.id);
  if (!rev) return res.status(404).json({ error: 'Sharh topilmadi' });
  const ws = db.workspaces.find((w) => w.slug === rev.workspaceSlug) || { name: rev.workspaceSlug, category: '' };
  const result = await generateReviewReply({
    workspaceName: ws.name,
    category: ws.category,
    customerName: rev.customerName,
    rating: rev.rating,
    text: rev.text
  });
  rev.aiReplyDraft = result.text;
  writeDb(db);
  res.json({ ok: true, ...result });
});

// Gemini AI: Turn positive review into Instagram/Telegram post
app.post('/api/reviews/:id/ai-post', async (req, res) => {
  const db = readDb();
  const rev = db.reviews.find((r) => r.id === req.params.id);
  if (!rev) return res.status(404).json({ error: 'Sharh topilmadi' });
  const ws = db.workspaces.find((w) => w.slug === rev.workspaceSlug) || { name: rev.workspaceSlug, category: '' };
  const result = await generateSocialPost({
    workspaceName: ws.name,
    category: ws.category,
    customerName: rev.customerName,
    rating: rev.rating,
    text: rev.text
  });
  res.json({ ok: true, ...result });
});

// Queue automated review invite
app.post('/api/invites', (req, res) => {
  const db = readDb();
  const { workspaceSlug, customerName, contact, channel = 'telegram' } = req.body || {};
  const ws = db.workspaces.find((w) => w.slug === workspaceSlug);
  if (!ws) {
    return res.status(404).json({ error: 'Workspace topilmadi' });
  }
  const invite = {
    id: 'inv_' + Date.now(),
    workspaceSlug,
    customerName: String(customerName || 'Yangi mijoz').trim(),
    contact: String(contact || 'client@example.com').trim(),
    channel,
    status: 'queued',
    scheduledFor: new Date().toISOString(),
    sentAt: null
  };
  db.invites.unshift(invite);
  appendLog(db, 'INVITE_QUEUED', `${ws.name}: ${invite.customerName} uchun avtomatik sharh soʻrovi navbatga qoʻshildi.`);
  writeDb(db);
  res.status(201).json({ invite });
});

// Automated billing webhook endpoint (Stripe / Payme / Click / LemonSqueezy compatible)
app.post('/api/webhooks/billing', async (req, res) => {
  try {
    const db = readDb();
    const { workspaceSlug, provider, eventType, plan } = req.body || {};
    if (!workspaceSlug) {
      return res.status(400).json({ error: 'workspaceSlug majburiy' });
    }
    const workspace = await processBillingWebhook(db, { workspaceSlug, provider, eventType, plan });
    writeDb(db);
    res.json({ ok: true, workspace, metrics: calculateMetrics(db).current });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// Trigger autonomous engine cycle on demand (Founder Admin only)
app.post('/api/automation/run-cycle', requireAdmin, async (req, res) => {
  const result = await runAutonomousCycle({ forceDigest: Boolean(req.body && req.body.forceDigest) });
  res.json(result);
});

// Telegram Webhook endpoint (optional alternative to long-polling)
app.post('/api/telegram/webhook', async (req, res) => {
  try {
    await processTelegramUpdate(req.body);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

if (require.main === module) {
  ensureDb();
  startScheduler();
  startTelegramBot();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TrustLoop SaaS server running at http://localhost:${PORT}`);
    console.log(`Landing page: http://localhost:${PORT}/`);
    console.log(`Dashboard:    http://localhost:${PORT}/dashboard.html`);
    console.log(`Collector:    http://localhost:${PORT}/collect.html?w=shifo-dental`);
  });
}

module.exports = app;
