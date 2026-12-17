const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');

const DB_PATH = path.join(__dirname, '..', 'data', 'db.json');
const PPTX_PATH = path.join(__dirname, '..', 'TrustLoop_Startup_Taqdimot.pptx');

async function run() {
  const { ensureDb } = require('../src/db');
  ensureDb();
  const dbBackup = fs.readFileSync(DB_PATH, 'utf8');

  const app = require('../src/server');
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Health & Web Pages
    const health = await fetch(`${baseUrl}/health`).then((r) => r.json());
    assert.strictEqual(health.status, 'ok');

    for (const p of ['/', '/dashboard.html', '/admin.html', '/collect.html?w=shifo-dental', '/upgrade.html?w=shifo-dental', '/widget.js']) {
      const res = await fetch(`${baseUrl}${p}`);
      assert.strictEqual(res.status, 200, `Expected 200 for ${p}`);
    }

    // 1b. Admin protection check
    const adminKey = process.env.ADMIN_KEY || 'trustloop-admin-2026';
    const unauthMetrics = await fetch(`${baseUrl}/api/metrics`);
    assert.strictEqual(unauthMetrics.status, 401, 'Expected 401 on /api/metrics without admin key');
    const authMetrics = await fetch(`${baseUrl}/api/metrics`, { headers: { 'x-admin-key': adminKey } });
    assert.strictEqual(authMetrics.status, 200, 'Expected 200 on /api/metrics with admin key');

    // 2. Self-Serve Workspace Creation with Referral
    const wsRes = await fetch(`${baseUrl}/api/workspaces`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Auto Clinic',
        category: 'Klinika',
        ownerEmail: 'test@clinic.uz',
        plan: 'free',
        referredBy: 'shifo-dental'
      })
    });
    assert.strictEqual(wsRes.status, 201);
    const wsData = await wsRes.json();
    const slug = wsData.workspace.slug;
    assert.ok(slug.startsWith('test-auto-clinic'));

    // 3. Smart Reputation Routing: 5-star positive
    const posRes = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workspaceSlug: slug,
        customerName: 'Ali',
        rating: 5,
        text: 'Ajoyib xizmat!'
      })
    }).then((r) => r.json());
    assert.strictEqual(posRes.review.status, 'approved');
    assert.strictEqual(posRes.routing.action, 'public_and_external_boost');

    // 4. Smart Reputation Routing: 2-star negative shield
    const negRes = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workspaceSlug: slug,
        customerName: 'Vali',
        rating: 2,
        text: 'Kutish vaqti uzoq boʻldi.'
      })
    }).then((r) => r.json());
    assert.strictEqual(negRes.review.status, 'private_alert');
    assert.strictEqual(negRes.routing.action, 'private_manager_escalation');

    // 5. Widget feed only exposes approved review & shows viral badge on free plan
    const widgetFree = await fetch(`${baseUrl}/api/widget/${slug}`).then((r) => r.json());
    assert.strictEqual(widgetFree.reviews.length, 1);
    assert.strictEqual(widgetFree.workspace.showPoweredBy, true);

    // 6. Billing Webhook auto-upgrade to Pro removes branding
    const billRes = await fetch(`${baseUrl}/api/webhooks/billing`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workspaceSlug: slug,
        provider: 'payme',
        eventType: 'payment.succeeded',
        plan: 'pro'
      })
    }).then((r) => r.json());
    assert.strictEqual(billRes.ok, true);
    assert.strictEqual(billRes.workspace.plan, 'pro');

    const widgetPro = await fetch(`${baseUrl}/api/widget/${slug}`).then((r) => r.json());
    assert.strictEqual(widgetPro.workspace.showPoweredBy, false);

    // 7. Invite queue + Autonomous cycle dispatch
    await fetch(`${baseUrl}/api/invites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workspaceSlug: slug,
        customerName: 'Dilnoza',
        contact: '@dilnoza',
        channel: 'telegram'
      })
    });
    const cycleRes = await fetch(`${baseUrl}/api/automation/run-cycle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
      body: JSON.stringify({ forceDigest: false })
    }).then((r) => r.json());
    assert.ok(cycleRes.sentInvites >= 1, 'Expected queued invite to be dispatched');

    // 8. Telegram Bot Command Handler tests
    const { handleTelegramCommand } = require('../src/telegram-bot');
    const startReply = await handleTelegramCommand('/start', '999000111');
    assert.ok(startReply.includes('999000111'), 'Expected chatId in /start reply');

    const kpiReply = await handleTelegramCommand('/kpi', '999000111');
    assert.ok(kpiReply.includes('$1,079/oy'), 'Expected target net profit in /kpi reply');

    const alertsReply = await handleTelegramCommand('/alerts', '999000111');
    assert.ok(alertsReply.includes('Negative Shield'), 'Expected Negative Shield alerts');

    const newBizReply = await handleTelegramCommand('/newbiz Telegram Test Spa', '999000111');
    assert.ok(newBizReply.includes('Telegram Test Spa'), 'Expected /newbiz creation confirmation');

    // 8b. QR Code + Payment Request + Telegram /pending & /approve + Referral Credit
    const qrRes = await fetch(`${baseUrl}/api/qr/${slug}`).then((r) => r.json());
    assert.ok(qrRes.dataUrl && qrRes.dataUrl.startsWith('data:image/png;base64,'), 'Expected valid PNG QR dataUrl');

    const payReqRes = await fetch(`${baseUrl}/api/payments/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workspaceSlug: slug,
        plan: 'pro',
        method: 'payme',
        contact: '@test_clinic',
        note: 'Test check #101'
      })
    }).then((r) => r.json());
    assert.strictEqual(payReqRes.ok, true);
    const payId = payReqRes.paymentRequest.id;

    const pendingReply = await handleTelegramCommand('/pending', '999000111');
    assert.ok(pendingReply.includes(payId), 'Expected pending payment ID in /pending');

    const approveReply = await handleTelegramCommand(`/approve ${payId}`, '999000111');
    assert.ok(approveReply.includes('PRO'), 'Expected Pro upgrade confirmation on /approve');

    const refReply = await handleTelegramCommand('/ref', '999000111');
    assert.ok(refReply.includes('Test Auto Clinic'), 'Expected referred business in /ref');

    // 8c. Gemini AI endpoints check (works with key or clean fallback)
    const aiStatus = await fetch(`${baseUrl}/api/ai/status`).then((r) => r.json());
    assert.ok(aiStatus.model, 'Expected Gemini model name in /api/ai/status');

    const aiReplyRes = await fetch(`${baseUrl}/api/reviews/${posRes.review.id}/ai-reply`, { method: 'POST' }).then((r) => r.json());
    assert.strictEqual(aiReplyRes.ok, true);
    assert.ok(aiReplyRes.text && aiReplyRes.text.length > 10, 'Expected AI reply draft text');

    const aiPostRes = await fetch(`${baseUrl}/api/reviews/${posRes.review.id}/ai-post`, { method: 'POST' }).then((r) => r.json());
    assert.strictEqual(aiPostRes.ok, true);
    assert.ok(aiPostRes.text && aiPostRes.text.length > 10, 'Expected AI social post draft text');

    // 9. PPTX Artifact check
    assert.ok(fs.existsSync(PPTX_PATH), 'PPTX file missing');
    assert.ok(fs.statSync(PPTX_PATH).size > 10000, 'PPTX file unexpectedly small');

    console.log('ALL TESTS PASSED: Backend, Smart Routing, Widget, Webhooks, Telegram Bot, Autopilot & PPTX verified.');
  } finally {
    server.close();
    fs.writeFileSync(DB_PATH, dbBackup, 'utf8');
  }
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
