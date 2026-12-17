const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const PLANS = {
  free: {
    id: 'free',
    name: 'Starter (Free)',
    priceMonthly: 0,
    maxReviews: 15,
    removeBranding: false,
    autoReminders: false
  },
  pro: {
    id: 'pro',
    name: 'Pro Autopilot',
    priceMonthly: 29,
    maxReviews: 500,
    removeBranding: true,
    autoReminders: true
  },
  agency: {
    id: 'agency',
    name: 'Agency Scale',
    priceMonthly: 79,
    maxReviews: 5000,
    removeBranding: true,
    autoReminders: true
  }
};

function createSeedData() {
  const now = new Date();
  const iso = (daysAgo) => new Date(now.getTime() - daysAgo * 86400000).toISOString();

  return {
    meta: {
      createdAt: iso(30),
      lastAutomationRun: iso(0.05),
      totalViralBadgeViews: 18420,
      totalWidgetLoads: 46910,
      monthlyInfraCostUsd: 107
    },
    workspaces: [
      {
        id: 'ws_1',
        slug: 'shifo-dental',
        name: 'Shifo Dental Clinic',
        category: 'Stomatologiya klinikasi',
        ownerEmail: 'admin@shifodental.uz',
        plan: 'pro',
        subscriptionStatus: 'active',
        externalReviewUrl: 'https://maps.google.com/?q=Shifo+Dental+Tashkent',
        brandColor: '#0F766E',
        createdAt: iso(28),
        widgetViews: 14230,
        referralCode: 'shifo-dental',
        referredBy: null,
        referralCreditsUsd: 8.7
      },
      {
        id: 'ws_2',
        slug: 'najot-academy',
        name: 'EduSpark Online Academy',
        category: 'Onlayn kurslar',
        ownerEmail: 'founder@eduspark.uz',
        plan: 'agency',
        subscriptionStatus: 'active',
        externalReviewUrl: 'https://maps.google.com/?q=EduSpark+Academy',
        brandColor: '#4F46E5',
        createdAt: iso(21),
        widgetViews: 22180,
        referralCode: 'najot-academy',
        referredBy: 'shifo-dental',
        referralCreditsUsd: 0
      },
      {
        id: 'ws_3',
        slug: 'aura-beauty',
        name: 'Aura Beauty Studio',
        category: 'Goʻzallik saloni',
        ownerEmail: 'hello@aurabeauty.uz',
        plan: 'free',
        subscriptionStatus: 'active',
        externalReviewUrl: 'https://maps.google.com/?q=Aura+Beauty',
        brandColor: '#DB2777',
        createdAt: iso(12),
        widgetViews: 10500,
        referralCode: 'aura-beauty',
        referredBy: null,
        referralCreditsUsd: 0
      }
    ],
    reviews: [
      {
        id: 'rev_101',
        workspaceSlug: 'shifo-dental',
        customerName: 'Aziza Karimova',
        customerRole: 'Implantatsiya mijozi',
        rating: 5,
        text: 'Ogʻriqsiz va juda sifatli xizmat! Qabulga yozilishdan tortib natijagacha hammasi mukammal boʻldi.',
        status: 'approved',
        routedTo: 'public_widget',
        createdAt: iso(14)
      },
      {
        id: 'rev_102',
        workspaceSlug: 'shifo-dental',
        customerName: 'Sardorbek Tursunov',
        customerRole: 'Doimiy mijoz',
        rating: 5,
        text: 'Shifokorlar juda eʼtiborli, narxlar esa shaffof. Oilamiz bilan shu klinikaga kelamiz.',
        status: 'approved',
        routedTo: 'public_widget',
        createdAt: iso(9)
      },
      {
        id: 'rev_103',
        workspaceSlug: 'shifo-dental',
        customerName: 'Dilnoza Rakhimova',
        customerRole: 'Ortodontiya mijozi',
        rating: 4,
        text: 'Natija aʼlo darajada, faqat kechki soatda 10 daqiqa kutishga toʻgʻri keldi. Umuman olganda tavsiya qilaman!',
        status: 'approved',
        routedTo: 'public_widget',
        createdAt: iso(5)
      },
      {
        id: 'rev_104',
        workspaceSlug: 'shifo-dental',
        customerName: 'Jasur Alimov',
        customerRole: 'Konsultatsiya',
        rating: 2,
        text: 'Resepshenda navbatim biroz kechikdi, iltimos vaqtni aniqroq rejalashtiring.',
        status: 'private_alert',
        routedTo: 'private_manager_inbox',
        createdAt: iso(2)
      },
      {
        id: 'rev_105',
        workspaceSlug: 'najot-academy',
        customerName: 'Madina Umarova',
        customerRole: 'Frontend bitiruvchisi',
        rating: 5,
        text: 'Kursni tugatganimdan 3 hafta oʻtib birinchi ishimni topdim. Mentorlar doim aloqada!',
        status: 'approved',
        routedTo: 'public_widget',
        createdAt: iso(10)
      },
      {
        id: 'rev_106',
        workspaceSlug: 'najot-academy',
        customerName: 'Bekzod Mirzayev',
        customerRole: 'UI/UX talabasi',
        rating: 5,
        text: 'Amaliy loyihalar juda kuchli. Portfolio tayyorlashda katta yordam berdi.',
        status: 'approved',
        routedTo: 'public_widget',
        createdAt: iso(4)
      },
      {
        id: 'rev_107',
        workspaceSlug: 'aura-beauty',
        customerName: 'Nilufar Saidova',
        customerRole: 'Doimiy mijoz',
        rating: 5,
        text: 'Juda shinam muhit va professional ustalar. Har safar xursand boʻlib chiqaman!',
        status: 'approved',
        routedTo: 'public_widget',
        createdAt: iso(6)
      }
    ],
    invites: [
      {
        id: 'inv_1',
        workspaceSlug: 'shifo-dental',
        customerName: 'Kamola Islomova',
        contact: 'kamola@example.com',
        channel: 'email',
        status: 'sent',
        scheduledFor: iso(0),
        sentAt: iso(0.1)
      },
      {
        id: 'inv_2',
        workspaceSlug: 'najot-academy',
        customerName: 'Otabek Rustamov',
        contact: '@otabek_dev',
        channel: 'telegram',
        status: 'queued',
        scheduledFor: iso(-0.1),
        sentAt: null
      }
    ],
    billingEvents: [
      {
        id: 'bill_1',
        workspaceSlug: 'shifo-dental',
        provider: 'stripe',
        eventType: 'payment.succeeded',
        amountUsd: 29,
        createdAt: iso(28)
      },
      {
        id: 'bill_2',
        workspaceSlug: 'najot-academy',
        provider: 'payme',
        eventType: 'payment.succeeded',
        amountUsd: 79,
        createdAt: iso(21)
      }
    ],
    automationLogs: [
      {
        id: 'log_1',
        type: 'REVIEW_INVITE_DISPATCHED',
        message: 'Shifo Dental Clinic uchun 1 ta avtomatik sharh soʻrovi yuborildi (Kamola Islomova).',
        createdAt: iso(0.1)
      },
      {
        id: 'log_2',
        type: 'NEGATIVE_SHIELD_TRIGGERED',
        message: '2★ salbiy fikr (Jasur Alimov) ommaviy vidjetdan yashirildi va menejerga shaxsiy ogohlantirish yuborildi.',
        createdAt: iso(2)
      },
      {
        id: 'log_3',
        type: 'BILLING_WEBHOOK_OK',
        message: 'EduSpark Online Academy (Agency Scale - $79/oy) avtomatik toʻlovi tasdiqlandi.',
        createdAt: iso(21)
      }
    ],
    paymentRequests: [],
    referrals: [
      {
        id: 'ref_1',
        referrerSlug: 'shifo-dental',
        referredSlug: 'najot-academy',
        referredName: 'EduSpark Online Academy',
        status: 'converted',
        rewardUsd: 8.7,
        createdAt: iso(21)
      }
    ]
  };
}

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedData();
    writeDb(seed);
  }
}

function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  const db = JSON.parse(raw);
  db.paymentRequests = db.paymentRequests || [];
  db.referrals = db.referrals || [];
  for (const ws of db.workspaces || []) {
    if (!ws.referralCode) ws.referralCode = ws.slug;
    if (typeof ws.referralCreditsUsd !== 'number') ws.referralCreditsUsd = 0;
  }
  return db;
}

function writeDb(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = DB_PATH + '.tmp';
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

function appendLog(db, type, message) {
  db.automationLogs.unshift({
    id: 'log_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    type,
    message,
    createdAt: new Date().toISOString()
  });
  if (db.automationLogs.length > 100) {
    db.automationLogs = db.automationLogs.slice(0, 100);
  }
}

module.exports = {
  PLANS,
  readDb,
  writeDb,
  appendLog,
  ensureDb
};
