const { PLANS, readDb, writeDb, appendLog } = require('./db');
const { analyzeNegativeAlert } = require('./gemini');

async function notifyOwnerTelegram(message) {
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  let chatId = (process.env.TELEGRAM_CHAT_ID || '').trim();
  if (!chatId) {
    try {
      const db = readDb();
      chatId = (db.meta && db.meta.telegramOwnerChatId) || '';
    } catch (_) {
      chatId = '';
    }
  }
  if (!token || !chatId) {
    return { delivered: false, channel: 'local_log', reason: 'TELEGRAM_BOT_TOKEN yoki TELEGRAM_CHAT_ID sozlanmagan' };
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML'
      })
    });
    const data = await res.json();
    return { delivered: Boolean(data.ok), channel: 'telegram', response: data };
  } catch (err) {
    return { delivered: false, channel: 'telegram', error: err.message };
  }
}

function calculateMetrics(db) {
  const activeWorkspaces = db.workspaces || [];
  let mrrUsd = 0;
  let payingCount = 0;
  let freeCount = 0;

  for (const ws of activeWorkspaces) {
    const plan = PLANS[ws.plan] || PLANS.free;
    if (ws.subscriptionStatus === 'active' && plan.priceMonthly > 0) {
      mrrUsd += plan.priceMonthly;
      payingCount += 1;
    } else if (plan.priceMonthly === 0) {
      freeCount += 1;
    }
  }

  const infraCostUsd = db.meta.monthlyInfraCostUsd || 107;
  const paymentFeesUsd = Math.round(mrrUsd * 0.035);
  const totalExpensesUsd = infraCostUsd + paymentFeesUsd;
  const netProfitUsd = mrrUsd - totalExpensesUsd;

  const targetModel = {
    proCount: 30,
    proPrice: 29,
    agencyCount: 4,
    agencyPrice: 79,
    projectedMrrUsd: 30 * 29 + 4 * 79, // $1,186
    projectedExpensesUsd: 107,
    projectedNetProfitUsd: 1079
  };

  const approvedReviews = db.reviews.filter((r) => r.status === 'approved').length;
  const shieldedReviews = db.reviews.filter((r) => r.status === 'private_alert').length;

  return {
    current: {
      mrrUsd,
      paymentFeesUsd,
      infraCostUsd,
      netProfitUsd,
      totalWorkspaces: activeWorkspaces.length,
      payingCount,
      freeCount,
      totalReviews: db.reviews.length,
      approvedReviews,
      shieldedReviews,
      totalWidgetLoads: db.meta.totalWidgetLoads || 0,
      totalViralBadgeViews: db.meta.totalViralBadgeViews || 0
    },
    targetModel,
    automationHealthy: true,
    lastAutomationRun: db.meta.lastAutomationRun
  };
}

async function processReviewSubmission(db, { workspaceSlug, customerName, customerRole, rating, text }) {
  const ws = db.workspaces.find((w) => w.slug === workspaceSlug);
  if (!ws) {
    throw new Error('Workspace topilmadi');
  }

  const numRating = Math.max(1, Math.min(5, Number(rating) || 5));
  const isPositive = numRating >= 4;

  const review = {
    id: 'rev_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
    workspaceSlug,
    customerName: String(customerName || 'Mijoz').trim().slice(0, 80),
    customerRole: String(customerRole || 'Tasdiqlangan mijoz').trim().slice(0, 80),
    rating: numRating,
    text: String(text || '').trim().slice(0, 600),
    status: isPositive ? 'approved' : 'private_alert',
    routedTo: isPositive ? 'public_widget' : 'private_manager_inbox',
    createdAt: new Date().toISOString()
  };

  db.reviews.unshift(review);

  if (isPositive) {
    appendLog(
      db,
      'POSITIVE_REVIEW_PUBLISHED',
      `${ws.name}: ${review.customerName} tomonidan ${numRating}★ sharh avtomatik tasdiqlandi va jonli vidjetga chiqarildi.`
    );
  } else {
    appendLog(
      db,
      'NEGATIVE_SHIELD_TRIGGERED',
      `${ws.name}: ${numRating}★ salbiy fikr (${review.customerName}) ommaviy vidjetdan yashirildi va menejerga shaxsiy ogohlantirish yuborildi.`
    );
    const aiAnalysis = await analyzeNegativeAlert({
      workspaceName: ws.name,
      customerName: review.customerName,
      rating: numRating,
      text: review.text
    });
    const aiBlock = aiAnalysis ? `\n\n🤖 <b>Gemini AI Tahlili:</b>\n${aiAnalysis.text}` : '';
    await notifyOwnerTelegram(
      `🛡 <b>TrustLoop Negative Shield</b>\nBiznes: ${ws.name}\nMijoz: ${review.customerName} (${numRating}★)\nFikr: ${review.text}\nHolat: Ommaviy vidjetdan himoyalandi.${aiBlock}`
    );
  }

  return {
    review,
    routing: isPositive
      ? {
          action: 'public_and_external_boost',
          externalReviewUrl: ws.externalReviewUrl,
          message: 'Rahmat! Fikringiz joylandi. Agar qulay boʻlsa, Google Maps sahifamizda ham baho qoldiring.'
        }
      : {
          action: 'private_manager_escalation',
          externalReviewUrl: null,
          message: 'Fikringiz uchun rahmat! Xabarimiz toʻgʻridan-toʻgʻri rahbariyatga yuborildi va tez orada siz bilan bogʻlanamiz.'
        }
  };
}

async function processBillingWebhook(db, { workspaceSlug, provider = 'stripe', eventType = 'payment.succeeded', plan }) {
  const ws = db.workspaces.find((w) => w.slug === workspaceSlug);
  if (!ws) {
    throw new Error('Workspace topilmadi');
  }

  const targetPlan = plan && PLANS[plan] ? plan : ws.plan === 'free' ? 'pro' : ws.plan;
  const planObj = PLANS[targetPlan] || PLANS.pro;

  if (eventType === 'payment.succeeded' || eventType === 'subscription.activated') {
    ws.plan = targetPlan;
    ws.subscriptionStatus = 'active';
    db.billingEvents.unshift({
      id: 'bill_' + Date.now(),
      workspaceSlug,
      provider,
      eventType,
      amountUsd: planObj.priceMonthly,
      createdAt: new Date().toISOString()
    });
    appendLog(
      db,
      'BILLING_WEBHOOK_OK',
      `${ws.name}: ${provider.toUpperCase()} orqali $${planObj.priceMonthly}/oy (${planObj.name}) toʻlovi avtomatik faollashtirildi.`
    );
    await notifyOwnerTelegram(
      `💰 <b>Yangi Avtomatik Toʻlov!</b>\nBiznes: ${ws.name}\nTarif: ${planObj.name} ($${planObj.priceMonthly}/oy)\nToʻlov tizimi: ${provider}`
    );

    // Award 30% referral bonus if referred by an existing partner/customer
    if (ws.referredBy && planObj.priceMonthly > 0) {
      const referrer = db.workspaces.find((w) => w.slug === ws.referredBy || w.referralCode === ws.referredBy);
      if (referrer) {
        const rewardUsd = Number((planObj.priceMonthly * 0.3).toFixed(2));
        referrer.referralCreditsUsd = Number(((referrer.referralCreditsUsd || 0) + rewardUsd).toFixed(2));
        const existingRef = db.referrals.find((r) => r.referredSlug === ws.slug);
        if (existingRef) {
          existingRef.status = 'converted';
          existingRef.rewardUsd = Number(((existingRef.rewardUsd || 0) + rewardUsd).toFixed(2));
        } else {
          db.referrals.unshift({
            id: 'ref_' + Date.now(),
            referrerSlug: referrer.slug,
            referredSlug: ws.slug,
            referredName: ws.name,
            status: 'converted',
            rewardUsd,
            createdAt: new Date().toISOString()
          });
        }
        appendLog(
          db,
          'REFERRAL_REWARD_CREDITED',
          `${referrer.name} doʻstini (${ws.name}) olib kelgani uchun +$${rewardUsd} (30%) bonus oldi.`
        );
      }
    }
  } else if (eventType === 'payment.failed') {
    ws.subscriptionStatus = 'past_due';
    appendLog(
      db,
      'DUNNING_RETRY_SCHEDULED',
      `${ws.name}: Toʻlov muvaffaqiyatsiz (${provider}). Avtomatik qayta yechish va eslatma xati rejalashtirildi.`
    );
  } else if (eventType === 'subscription.canceled') {
    ws.plan = 'free';
    ws.subscriptionStatus = 'active';
    appendLog(
      db,
      'SUBSCRIPTION_DOWNGRADED',
      `${ws.name}: Obuna bekor qilindi va maʼlumotlar saqlangan holda Starter (Free + Viral Badge) tarifiga oʻtkazildi.`
    );
  }

  return ws;
}

async function runAutonomousCycle({ forceDigest = false } = {}) {
  const db = readDb();
  const now = new Date();
  let sentInvites = 0;

  for (const inv of db.invites) {
    if (inv.status === 'queued' && new Date(inv.scheduledFor) <= now) {
      inv.status = 'sent';
      inv.sentAt = now.toISOString();
      sentInvites += 1;
      appendLog(
        db,
        'REVIEW_INVITE_DISPATCHED',
        `Avtopilot: ${inv.customerName} (${inv.channel}) ga avtomatik sharh taklifi yuborildi.`
      );
    }
  }

  db.meta.lastAutomationRun = now.toISOString();
  const metrics = calculateMetrics(db);

  let telegramResult = null;
  if (forceDigest || sentInvites > 0) {
    const digest =
      `📊 <b>TrustLoop Avtopilot Hisoboti</b>\n` +
      `MRR: $${metrics.current.mrrUsd}/oy | Sof foyda (joriy): $${metrics.current.netProfitUsd}\n` +
      `Maqsadli model: $${metrics.targetModel.projectedNetProfitUsd}/oy sof foyda\n` +
      `Faol bizneslar: ${metrics.current.totalWorkspaces} | Yuborilgan takliflar: ${sentInvites}`;
    telegramResult = await notifyOwnerTelegram(digest);
  }

  writeDb(db);
  return {
    executedAt: now.toISOString(),
    sentInvites,
    metrics: metrics.current,
    telegramResult
  };
}

async function createPaymentRequest(db, { workspaceSlug, plan = 'pro', method = 'card_or_payme', contact = '', note = '' }) {
  const ws = db.workspaces.find((w) => w.slug === workspaceSlug);
  if (!ws) throw new Error('Workspace topilmadi');
  const targetPlan = PLANS[plan] && PLANS[plan].priceMonthly > 0 ? plan : 'pro';
  const planObj = PLANS[targetPlan];

  const reqObj = {
    id: 'pay_' + Date.now().toString(36),
    workspaceSlug: ws.slug,
    workspaceName: ws.name,
    plan: targetPlan,
    amountUsd: planObj.priceMonthly,
    method: String(method || 'card_or_payme').slice(0, 40),
    contact: String(contact || ws.ownerEmail || '').slice(0, 100),
    note: String(note || '').slice(0, 200),
    status: 'pending',
    createdAt: new Date().toISOString(),
    approvedAt: null
  };

  db.paymentRequests.unshift(reqObj);
  appendLog(
    db,
    'PAYMENT_REQUEST_CREATED',
    `${ws.name}: ${planObj.name} ($${planObj.priceMonthly}) uchun toʻlov soʻrovi yuborildi (${reqObj.id}).`
  );

  await notifyOwnerTelegram(
    `💳 <b>Yangi Toʻlov Soʻrovi!</b>\n` +
      `ID: <code>${reqObj.id}</code>\n` +
      `Biznes: ${ws.name}\n` +
      `Tarif: ${planObj.name} ($${planObj.priceMonthly}/oy)\n` +
      `Usul: ${reqObj.method}\n` +
      `Aloqa: ${reqObj.contact}\n` +
      `Izoh: ${reqObj.note || '—'}\n\n` +
      `Tasdiqlash uchun yuboring:\n<code>/approve ${reqObj.id}</code>`
  );

  return reqObj;
}

async function approvePaymentRequest(db, paymentId) {
  const reqObj = db.paymentRequests.find((p) => p.id === paymentId);
  if (!reqObj) throw new Error('Toʻlov soʻrovi topilmadi');
  if (reqObj.status === 'approved') {
    const ws = db.workspaces.find((w) => w.slug === reqObj.workspaceSlug);
    return { paymentRequest: reqObj, workspace: ws, alreadyApproved: true };
  }
  reqObj.status = 'approved';
  reqObj.approvedAt = new Date().toISOString();
  const ws = await processBillingWebhook(db, {
    workspaceSlug: reqObj.workspaceSlug,
    provider: reqObj.method || 'manual_instant',
    eventType: 'payment.succeeded',
    plan: reqObj.plan
  });
  return { paymentRequest: reqObj, workspace: ws, alreadyApproved: false };
}

function startScheduler() {
  const minutes = Math.max(1, Number(process.env.AUTOMATION_INTERVAL_MINUTES) || 60);
  const timer = setInterval(() => {
    runAutonomousCycle().catch((err) => {
      console.error('[Automation Error]', err);
    });
  }, minutes * 60 * 1000);
  timer.unref();
  return timer;
}

module.exports = {
  notifyOwnerTelegram,
  calculateMetrics,
  processReviewSubmission,
  processBillingWebhook,
  createPaymentRequest,
  approvePaymentRequest,
  runAutonomousCycle,
  startScheduler
};
