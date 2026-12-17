const { PLANS, readDb, writeDb, appendLog } = require('./db');
const { calculateMetrics, runAutonomousCycle, approvePaymentRequest } = require('./automation');

function getBotToken() {
  return (process.env.TELEGRAM_BOT_TOKEN || '').trim();
}

async function tgApi(method, payload = {}) {
  const token = getBotToken();
  if (!token) return null;
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

async function sendTelegramMessage(chatId, text, replyMarkup) {
  const body = {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true
  };
  if (replyMarkup) body.reply_markup = replyMarkup;
  return tgApi('sendMessage', body);
}

function mainKeyboard() {
  return {
    keyboard: [
      [{ text: '📊 /kpi' }, { text: '🛡 /alerts' }],
      [{ text: '💳 /pending' }, { text: '🤝 /ref' }],
      [{ text: '🏢 /workspaces' }, { text: '⚡ /cycle' }],
      [{ text: '📌 /setowner' }]
    ],
    resize_keyboard: true
  };
}

async function handleTelegramCommand(rawText, chatId) {
  const text = String(rawText || '').trim();
  const cmd = text.replace(/^[^\w/]*/, '').split(/\s+/)[0].toLowerCase();

  if (cmd === '/start' || cmd === '/help') {
    const db = readDb();
    if (!db.meta.telegramOwnerChatId && chatId) {
      db.meta.telegramOwnerChatId = String(chatId);
      appendLog(db, 'TELEGRAM_OWNER_LINKED', `Telegram egasi chat_id (${chatId}) avtomatik bogʻlandi.`);
      writeDb(db);
    }
    return (
      `⚡ <b>TrustLoop Avtopilot Boti</b>\n\n` +
      `Sizning Chat ID: <code>${chatId}</code>\n` +
      `Ushbu bot orqali biznesingizni masofadan boshqarasiz:\n\n` +
      `📊 /kpi — MRR, sof foyda va maqsad holati\n` +
      `🛡 /alerts — 1–3★ yashirin salbiy fikrlar\n` +
      `💳 /pending — Tasdiqlashni kutayotgan toʻlovlar\n` +
      `🤝 /ref — Doʻstini olib kelgan hamkorlar statistikasi\n` +
      `🏢 /workspaces — Faol bizneslar roʻyxati\n` +
      `⚡ /cycle — Avtopilot siklini hozir yuritish\n` +
      `➕ <code>/newbiz Klinika Nomi</code> — Yangi biznes ochish\n` +
      `✅ <code>/approve pay_id</code> — Toʻlovni tasdiqlab Pro yoqish\n` +
      `📌 /setowner — Shu chatni bildirishnomalar uchun egasi sifatida belgilash`
    );
  }

  if (cmd === '/setowner') {
    const db = readDb();
    db.meta.telegramOwnerChatId = String(chatId);
    appendLog(db, 'TELEGRAM_OWNER_LINKED', `Telegram egasi chat_id (${chatId}) saqlandi.`);
    writeDb(db);
    return `✅ Tayyor! Endi barcha <b>Negative Shield</b> va toʻlov xabarlari shu chatga (<code>${chatId}</code>) yuboriladi.`;
  }

  if (cmd === '/kpi') {
    const db = readDb();
    const m = calculateMetrics(db);
    const c = m.current;
    const t = m.targetModel;
    return (
      `📊 <b>TrustLoop Jonli KPI</b>\n\n` +
      `💰 Joriy MRR: <b>$${c.mrrUsd}/oy</b> (${c.payingCount} pullik, ${c.freeCount} bepul)\n` +
      `📈 Joriy sof foyda: <b>$${c.netProfitUsd}/oy</b>\n` +
      `🎯 Maqsadli model: <b>$${t.projectedNetProfitUsd.toLocaleString('en-US')}/oy</b> (${t.proCount} Pro + ${t.agencyCount} Agency)\n` +
      `⭐ Sharhlar: <b>${c.totalReviews}</b> (🛡 ${c.shieldedReviews} ta salbiy himoyalandi)\n` +
      `👀 Vidjet koʻrishlar: <b>${c.totalWidgetLoads.toLocaleString()}</b> (Viral: ${c.totalViralBadgeViews.toLocaleString()})`
    );
  }

  if (cmd === '/alerts') {
    const db = readDb();
    const alerts = db.reviews.filter((r) => r.status === 'private_alert').slice(0, 5);
    if (!alerts.length) {
      return `✅ Hozircha 1–3★ yashirin salbiy fikrlar yoʻq.`;
    }
    return (
      `🛡 <b>Soʻnggi Yashirin Salbiy Fikrlar (Negative Shield)</b>\n\n` +
      alerts
        .map(
          (a) =>
            `• <b>${a.workspaceSlug}</b> | ${a.customerName} (${a.rating}★)\n  "${a.text}"`
        )
        .join('\n\n')
    );
  }

  if (cmd === '/workspaces') {
    const db = readDb();
    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    return (
      `🏢 <b>Faol Bizneslar (${db.workspaces.length} ta)</b>\n\n` +
      db.workspaces
        .slice(0, 10)
        .map(
          (w) =>
            `• <b>${w.name}</b> (${w.plan.toUpperCase()})\n  Collector: ${appUrl}/collect.html?w=${w.slug}`
        )
        .join('\n\n')
    );
  }

  if (cmd === '/cycle') {
    const result = await runAutonomousCycle({ forceDigest: false });
    return (
      `⚡ <b>Avtopilot Sikli Bajarildi</b>\n` +
      `Yuborilgan takliflar: <b>${result.sentInvites}</b>\n` +
      `Joriy MRR: <b>$${result.metrics.mrrUsd}/oy</b>`
    );
  }

  if (cmd === '/newbiz') {
    const name = text.replace(/^\/newbiz\s*/i, '').trim();
    if (name.length < 2) {
      return `Foydalanish: <code>/newbiz Baraka Med Clinic</code>`;
    }
    const db = readDb();
    const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'biznes';
    let slug = baseSlug;
    let i = 1;
    while (db.workspaces.some((w) => w.slug === slug)) slug = `${baseSlug}-${i++}`;

    const ws = {
      id: 'ws_' + Date.now(),
      slug,
      name,
      category: 'Telegram orqali yaratilgan',
      ownerEmail: 'telegram@trustloop.uz',
      plan: 'free',
      subscriptionStatus: 'active',
      externalReviewUrl: `https://maps.google.com/?q=${encodeURIComponent(name)}`,
      brandColor: '#4F46E5',
      createdAt: new Date().toISOString(),
      widgetViews: 0
    };
    db.workspaces.unshift(ws);
    appendLog(db, 'TELEGRAM_SIGNUP', `Telegram bot orqali yangi biznes ochildi: ${ws.name}`);
    writeDb(db);
    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    return (
      `✅ <b>${ws.name}</b> yaratildi!\n\n` +
      `🔗 Sharh yigʻish havolasi:\n${appUrl}/collect.html?w=${ws.slug}\n\n` +
      `💻 Saytga qoʻyish kodi:\n<code>&lt;script src="${appUrl}/widget.js" data-workspace="${ws.slug}" async&gt;&lt;/script&gt;</code>`
    );
  }

  if (cmd === '/pending') {
    const db = readDb();
    const pending = db.paymentRequests.filter((p) => p.status === 'pending');
    if (!pending.length) {
      return `✅ Tasdiqlashni kutayotgan toʻlovlar yoʻq.`;
    }
    return (
      `💳 <b>Kutayotgan Toʻlovlar (${pending.length} ta)</b>\n\n` +
      pending
        .slice(0, 10)
        .map(
          (p) =>
            `• <b>${p.workspaceName}</b> — $${p.amountUsd} (${p.plan.toUpperCase()})\n` +
            `  Aloqa: ${p.contact || '—'}\n` +
            `  Tasdiqlash: <code>/approve ${p.id}</code>`
        )
        .join('\n\n')
    );
  }

  if (cmd === '/approve') {
    const paymentId = text.replace(/^\/approve\s*/i, '').trim();
    if (!paymentId) {
      return `Foydalanish: <code>/approve pay_xxxx</code>`;
    }
    try {
      const db = readDb();
      const res = await approvePaymentRequest(db, paymentId);
      writeDb(db);
      return (
        `✅ <b>Toʻlov Tasdiqlandi!</b>\n` +
        `Biznes: ${res.workspace.name}\n` +
        `Yangi tarif: <b>${res.workspace.plan.toUpperCase()}</b> ($${res.paymentRequest.amountUsd}/oy)\n` +
        `Sayt vidjeti endi oq-yorliq (white-label) rejimida ishlaydi!`
      );
    } catch (err) {
      return `❌ Xato: ${err.message}`;
    }
  }

  if (cmd === '/ref') {
    const db = readDb();
    if (!db.referrals.length) {
      return `🤝 Hozircha referral orqali kelgan mijozlar yoʻq.`;
    }
    const converted = db.referrals.filter((r) => r.status === 'converted').length;
    return (
      `🤝 <b>Referral (Doʻstini Olib Kelish) Statistikasi</b>\n` +
      `Jami takliflar: <b>${db.referrals.length}</b> | Pullik boʻlgan: <b>${converted}</b>\n\n` +
      db.referrals
        .slice(0, 6)
        .map((r) => `• ${r.referrerSlug} → <b>${r.referredName}</b> (${r.status}, +$${r.rewardUsd})`)
        .join('\n')
    );
  }

  return `Buyruq tushunilmadi. Menyudan birini tanlang yoki /help yozing.`;
}

async function processTelegramUpdate(update) {
  const msg = update && (update.message || update.edited_message);
  if (!msg || !msg.chat || !msg.text) return null;
  const chatId = msg.chat.id;
  const reply = await handleTelegramCommand(msg.text, chatId);
  if (getBotToken()) {
    await sendTelegramMessage(chatId, reply, mainKeyboard());
  }
  return reply;
}

function startTelegramBot() {
  const token = getBotToken();
  if (!token) {
    console.log('[Telegram Bot] Kutish rejimida (.env ga TELEGRAM_BOT_TOKEN kiriting — bot avtomatik yonadi).');
    return { active: false };
  }

  let offset = 0;
  let stopped = false;

  async function poll() {
    while (!stopped) {
      try {
        const res = await fetch(
          `https://api.telegram.org/bot${token}/getUpdates?timeout=25&offset=${offset}`
        );
        const data = await res.json();
        if (data && data.ok && Array.isArray(data.result)) {
          for (const upd of data.result) {
            offset = upd.update_id + 1;
            await processTelegramUpdate(upd);
          }
        }
      } catch (err) {
        console.error('[Telegram Poll Error]', err.message);
        await new Promise((r) => setTimeout(r, 4000));
      }
    }
  }

  poll();
  console.log('[Telegram Bot] Faol! Long-polling orqali buyruqlarni qabul qilmoqda.');
  return {
    active: true,
    stop: () => {
      stopped = true;
    }
  };
}

module.exports = {
  handleTelegramCommand,
  processTelegramUpdate,
  startTelegramBot
};
