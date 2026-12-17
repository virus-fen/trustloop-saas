const path = require('path');
const PptxGenJS = require('pptxgenjs');

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 inches
pptx.author = 'TrustLoop Startup';
pptx.company = 'TrustLoop Micro-SaaS';
pptx.subject = 'Oylik $1,000+ Sof Foyda Keltiruvchi Avtonom Startup Taqdimoti';
pptx.title = 'TrustLoop — Avtonom Micro-SaaS Pitch Deck';

const C = {
  bg: '0B1120',
  surface: '111827',
  card: '1E293B',
  border: '334155',
  text: 'F8FAFC',
  muted: '94A3B8',
  indigo: '6366F1',
  emerald: '10B981',
  amber: 'F59E0B',
  rose: 'F43F5E',
  white: 'FFFFFF'
};

function addHeader(slide, tag, title, pageNum) {
  slide.background = { color: C.bg };
  // Top accent bar
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.08, fill: { color: C.indigo } });
  // Tag pill
  slide.addText(tag.toUpperCase(), {
    x: 0.6, y: 0.35, w: 4.5, h: 0.3,
    fontSize: 10, bold: true, color: C.emerald, fontFace: 'Segoe UI'
  });
  // Title
  slide.addText(title, {
    x: 0.6, y: 0.65, w: 11.5, h: 0.55,
    fontSize: 24, bold: true, color: C.text, fontFace: 'Segoe UI'
  });
  // Footer
  slide.addText('TrustLoop Micro-SaaS • Avtonom Daromad Tizimi', {
    x: 0.6, y: 7.05, w: 8.0, h: 0.3,
    fontSize: 9.5, color: C.muted, fontFace: 'Segoe UI'
  });
  slide.addText(`${pageNum} / 10`, {
    x: 11.7, y: 7.05, w: 1.0, h: 0.3, align: 'right',
    fontSize: 9.5, color: C.muted, fontFace: 'Segoe UI'
  });
}

function addCard(slide, { x, y, w, h, title, body, accent = C.indigo }) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.08,
    fill: { color: C.surface },
    line: { color: C.border, width: 1 }
  });
  slide.addShape(pptx.ShapeType.rect, {
    x, y: y + 0.16, w: 0.07, h: 0.35,
    fill: { color: accent }
  });
  slide.addText(title, {
    x: x + 0.22, y: y + 0.14, w: w - 0.35, h: 0.38,
    fontSize: 14, bold: true, color: C.text, fontFace: 'Segoe UI'
  });
  slide.addText(body, {
    x: x + 0.22, y: y + 0.56, w: w - 0.35, h: h - 0.72,
    fontSize: 11.5, color: C.muted, fontFace: 'Segoe UI', valign: 'top'
  });
}

// ---------------- SLIDE 1: COVER ----------------
{
  const s = pptx.addSlide();
  s.background = { color: C.bg };
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.1, fill: { color: C.emerald } });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 0.8, y: 1.1, w: 4.1, h: 0.42, rectRadius: 0.2,
    fill: { color: C.card }, line: { color: C.emerald, width: 1 }
  });
  s.addText('AVTONOM MICRO-SAAS STARTUP LOYIHASI', {
    x: 0.9, y: 1.13, w: 3.9, h: 0.36, align: 'center',
    fontSize: 10.5, bold: true, color: C.emerald, fontFace: 'Segoe UI'
  });

  s.addText('TrustLoop', {
    x: 0.8, y: 1.75, w: 11.0, h: 0.9,
    fontSize: 52, bold: true, color: C.white, fontFace: 'Segoe UI'
  });
  s.addText('Egasiz ham 24/7 ishlaydigan, oyiga $1,000+ sof foyda keltiruvchi\navtomatlashtirilgan mijozlar ishonchi va sharhlar platformasi', {
    x: 0.8, y: 2.75, w: 10.5, h: 1.0,
    fontSize: 20, color: C.muted, fontFace: 'Segoe UI'
  });

  const kpis = [
    { val: '$1,079 / oy', lbl: 'Maqsadli Sof Foyda', color: C.emerald },
    { val: '34 ta Mijoz', lbl: '30 Pro ($29) + 4 Agency ($79)', color: C.indigo },
    { val: '91% Marja', lbl: 'Past xarajatli SaaS arxitekturasi', color: C.amber },
    { val: '100% Avtopilot', lbl: 'Self-serve + Webhook + Cron', color: C.emerald }
  ];
  kpis.forEach((k, i) => {
    const kx = 0.8 + i * 3.0;
    s.addShape(pptx.ShapeType.roundRect, {
      x: kx, y: 4.4, w: 2.75, h: 1.5, rectRadius: 0.08,
      fill: { color: C.surface }, line: { color: C.border, width: 1 }
    });
    s.addText(k.val, {
      x: kx + 0.18, y: 4.62, w: 2.4, h: 0.55,
      fontSize: 21, bold: true, color: k.color, fontFace: 'Segoe UI'
    });
    s.addText(k.lbl, {
      x: kx + 0.18, y: 5.2, w: 2.4, h: 0.55,
      fontSize: 11.5, color: C.muted, fontFace: 'Segoe UI'
    });
  });

  s.addText('Tayyor veb-ilova, embed vidjet, avtomatizatsiya dvigateli va biznes rejasi bilan • 2026', {
    x: 0.8, y: 6.75, w: 11.5, h: 0.35, fontSize: 11, color: C.muted, fontFace: 'Segoe UI'
  });
}

// ---------------- SLIDE 2: MUAMMO ----------------
{
  const s = pptx.addSlide();
  addHeader(s, '01 • Bozor Muammosi', 'Bizneslar nima uchun har oy mijoz va pul yoʻqotmoqda?', 2);

  addCard(s, {
    x: 0.6, y: 1.45, w: 3.9, h: 2.45, accent: C.rose,
    title: '1. Salbiy sharhlar ochiqqa chiqadi',
    body: 'Mamnun mijozlar jim ketadi, norozi mijoz esa darhol Google Maps yoki 2GIS ga 1★ yozadi. Bitta salbiy baho yangi mijozlarning 22% ini qaytaradi.'
  });
  addCard(s, {
    x: 4.7, y: 1.45, w: 3.9, h: 2.45, accent: C.amber,
    title: '2. Saytlarda isbot (Social Proof) yoʻq',
    body: 'Klinika, oʻquv markaz va salon saytlariga kirgan foydalanuvchilar haqiqiy mijoz fikrini koʻrmaydi — konversiya 2–3 barobar past qoladi.'
  });
  addCard(s, {
    x: 8.8, y: 1.45, w: 3.9, h: 2.45, accent: C.indigo,
    title: '3. Qoʻlda sharh yigʻish imkonsiz',
    body: 'Menejerlar har bir mijozga alohida yozib sharh soʻrashni unutadi. Tizimsiz bizneslarda reyting sekin oʻsadi va mijozlar raqobatchiga ketadi.'
  });

  addCard(s, {
    x: 0.6, y: 4.2, w: 12.1, h: 2.4, accent: C.emerald,
    title: 'Nega bu muammo $1,000+/oy passiv SaaS uchun ideal?',
    body: '• Doimiy ogʻriq (Evergreen): Biznes bor ekan, mijoz ishonchi va Google reytingi har doim kerak.\n• Yopishqoq mahsulot (Low Churn): Bir marta saytga <script> vidjet qoʻygan biznes uni oʻchirib tashlamaydi — obunani yillab toʻlaydi.\n• Nol qoʻl mehnati: Mijoz oʻzi ulanadi, dastur oʻzi ishlaydi.'
  });
}

// ---------------- SLIDE 3: YECHIM ----------------
{
  const s = pptx.addSlide();
  addHeader(s, '02 • Yechim — TrustLoop', 'Smart Reputation Routing + 1 Qatorli Jonli Vidjet', 3);

  addCard(s, {
    x: 0.6, y: 1.45, w: 5.9, h: 2.5, accent: C.emerald,
    title: '4–5★ Baxtli Mijozlar → Ommaviy Vidjet & Google Maps',
    body: 'Ijobiy baho berganda sharh avtomatik ravishda biznes saytidagi «Wall of Love» vidjetiga chiqadi va mijozga 1 bosish bilan Google Maps / 2GIS da ham baholash taklif etiladi.'
  });
  addCard(s, {
    x: 6.8, y: 1.45, w: 5.9, h: 2.5, accent: C.rose,
    title: '1–3★ Norozi Mijozlar → Yashirin Rahbar Ogohlantirishi',
    body: 'Salbiy fikr ommaviy saytga chiqmaydi! U «Negative Shield» orqali yopiq saqlanadi va shu zahoti biznes egasining Telegramiga yuboriladi — muammo tinch hal qilinadi.'
  });
  addCard(s, {
    x: 0.6, y: 4.2, w: 5.9, h: 2.4, accent: C.indigo,
    title: '1 Qatorli Embed Kod (No-Code)',
    body: '<script src=".../widget.js" data-workspace="klinika"></script>\nWordPress, Tilda, Webflow, Shopify yoki oddiy HTML saytga 30 soniyada oʻrnatiladi.'
  });
  addCard(s, {
    x: 6.8, y: 4.2, w: 5.9, h: 2.4, accent: C.amber,
    title: 'Oʻrnatilgan Viral Oʻsish (PLG)',
    body: 'Bepul tarifdagi har bir vidjet ostida «⚡ Powered by TrustLoop» havolasi turadi. Mijozlarning oʻzi sizga yangi bepul va pullik foydalanuvchilarni olib keladi.'
  });
}

// ---------------- SLIDE 4: MAHSULOT OQIMI ----------------
{
  const s = pptx.addSlide();
  addHeader(s, '03 • Mahsulot Qanday Ishlaydi', 'Inson aralashuvisiz 4 bosqichli avtomatik sikl', 4);

  const steps = [
    { num: '01', title: '30 Soniyali Ulanish', desc: 'Biznes egasi saytda roʻyxatdan oʻtadi. Tizim avtomatik workspace, collector link va embed kod yaratadi.' },
    { num: '02', title: 'Avtomatik Taklif', desc: 'Scheduler mijozga Telegram/Email orqali 20 soniyalik baholash havolasini yuboradi.' },
    { num: '03', title: 'Aqlli Filtrlash', desc: '4–5★ ommaviy vidjetga va Google Maps ga; 1–3★ esa yopiq rahbar inboxiga yoʻnaltiriladi.' },
    { num: '04', title: 'Konversiya & Toʻlov', desc: 'Saytdagi jonli vidjet sotuvni oshiradi; Stripe/Payme webhook esa har oy obunani avtomatik yechadi.' }
  ];

  steps.forEach((st, idx) => {
    const sx = 0.6 + idx * 3.1;
    s.addShape(pptx.ShapeType.roundRect, {
      x: sx, y: 1.6, w: 2.85, h: 4.7, rectRadius: 0.1,
      fill: { color: C.surface }, line: { color: C.border, width: 1 }
    });
    s.addText(st.num, {
      x: sx + 0.2, y: 1.85, w: 1.0, h: 0.5,
      fontSize: 28, bold: true, color: C.indigo, fontFace: 'Segoe UI'
    });
    s.addText(st.title, {
      x: sx + 0.2, y: 2.55, w: 2.45, h: 0.5,
      fontSize: 15, bold: true, color: C.text, fontFace: 'Segoe UI'
    });
    s.addText(st.desc, {
      x: sx + 0.2, y: 3.2, w: 2.45, h: 2.8,
      fontSize: 12, color: C.muted, fontFace: 'Segoe UI', valign: 'top'
    });
  });
}

// ---------------- SLIDE 5: BOZOR VA MIJOZLAR ----------------
{
  const s = pptx.addSlide();
  addHeader(s, '04 • Maqsadli Bozor (ICP)', 'Kimga sotamiz? Yuqori LTV ga ega B2B segmentlar', 5);

  s.addTable([
    [
      { text: 'Segment', options: { bold: true, fill: { color: C.indigo }, color: C.white } },
      { text: 'Nima uchun kerak?', options: { bold: true, fill: { color: C.indigo }, color: C.white } },
      { text: 'Tavsiya Tarif', options: { bold: true, fill: { color: C.indigo }, color: C.white } },
      { text: 'Oʻrtacha qolish muddati', options: { bold: true, fill: { color: C.indigo }, color: C.white } }
    ],
    ['Stomatologiya & Klinikalar', 'Ishonch hal qiluvchi omil; 1 ta mijoz $300–$2,000', 'Pro ($29/oy)', '18–24+ oy'],
    ['Onlayn Kurslar & Oʻquv Markazlar', 'Bitiruvchilar natijasi sotuvni 2x oshiradi', 'Pro / Agency ($29–$79)', '12–18 oy'],
    ['Goʻzallik Salonlari & Fitness', 'Google Maps / 2GIS reytingini koʻtarish', 'Starter → Pro ($29)', '12+ oy'],
    ['Veb-Studiyalar & Marketing Agentliklar', 'Oʻz mijozlariga tayyor xizmat sifatida sotadi', 'Agency ($79/oy)', '24+ oy'],
    ['Global Micro-SaaS & E-commerce', 'Landing page konversiyasini oshirish', 'Pro ($29/oy)', '14+ oy']
  ], {
    x: 0.6, y: 1.5, w: 12.1, h: 4.9,
    fontFace: 'Segoe UI', fontSize: 12, color: C.text,
    fill: { color: C.surface },
    border: { type: 'solid', color: C.border, pt: 1 },
    rowH: [0.55, 0.85, 0.85, 0.85, 0.85, 0.85],
    valign: 'middle'
  });
}

// ---------------- SLIDE 6: BIZNES MODEL VA NARXLASH ----------------
{
  const s = pptx.addSlide();
  addHeader(s, '05 • Biznes Model & Narxlash', 'Product-Led Growth (PLG): Bepuldan Avtomatik Pullikka', 6);

  const plans = [
    {
      name: 'Starter (Free)', price: '$0 / oy', accent: C.muted,
      pts: '• 15 tagacha tasdiqlangan sharh\n• 1 qatorli embed vidjet\n• Salbiy fikr qalqoni\n• «Powered by TrustLoop» viral havolasi\n\nMaqsad: Bepul trafik va virusli tarqalish'
    },
    {
      name: 'Pro Autopilot', price: '$29 / oy', accent: C.indigo,
      pts: '• 500 tagacha sharh\n• Avtomatik Telegram/Email takliflar\n• Brendingsiz (White-label)\n• Google Maps / 2GIS ga yoʻnaltirish\n\nMaqsad: Asosiy daromad dvigateli (30 ta mijoz)'
    },
    {
      name: 'Agency Scale', price: '$79 / oy', accent: C.emerald,
      pts: '• 5,000 tagacha sharh va koʻp filiallar\n• Webhook & CRM integratsiyalar\n• Hamkor agentliklar uchun white-label\n• Ustuvor qoʻllab-quvvatlash\n\nMaqsad: Tez MRR oʻsishi (4 ta agentlik)'
    }
  ];

  plans.forEach((p, i) => {
    const px = 0.6 + i * 4.15;
    s.addShape(pptx.ShapeType.roundRect, {
      x: px, y: 1.55, w: 3.85, h: 5.0, rectRadius: 0.1,
      fill: { color: C.surface }, line: { color: p.accent, width: i === 1 ? 2 : 1 }
    });
    s.addText(p.name, { x: px + 0.25, y: 1.8, w: 3.35, h: 0.4, fontSize: 16, bold: true, color: C.text, fontFace: 'Segoe UI' });
    s.addText(p.price, { x: px + 0.25, y: 2.25, w: 3.35, h: 0.6, fontSize: 28, bold: true, color: p.accent, fontFace: 'Segoe UI' });
    s.addText(p.pts, { x: px + 0.25, y: 3.05, w: 3.35, h: 3.2, fontSize: 12, color: C.muted, fontFace: 'Segoe UI', valign: 'top' });
  });
}

// ---------------- SLIDE 7: MOLIYAVIY MODEL ($1,079/oy SOF FOYDA) ----------------
{
  const s = pptx.addSlide();
  addHeader(s, '06 • Moliyaviy Model (Unit Economics)', 'Oyiga $1,079 Sof Foyda — Atigi 34 ta Biznes Bilan', 7);

  // Chart on left
  s.addChart(pptx.ChartType.bar, [
    {
      name: 'Oylik Summa (USD)',
      labels: ['Pro (30×$29)', 'Agency (4×$79)', 'Jami MRR', 'Xarajatlar', 'SOF FOYDA'],
      values: [870, 316, 1186, 107, 1079]
    }
  ], {
    x: 0.6, y: 1.5, w: 6.4, h: 5.0,
    barDir: 'col',
    chartColors: [C.indigo],
    showValue: true,
    dataLabelColor: C.text,
    dataLabelFontSize: 11,
    catAxisLabelColor: C.text,
    valAxisLabelColor: C.muted,
    valGridLine: { color: C.border, size: 0.5 },
    plotArea: { fill: { color: C.surface } },
    chartArea: { fill: { color: C.surface }, roundedCorners: true }
  });

  // Table on right
  s.addTable([
    [
      { text: 'Koʻrsatkich', options: { bold: true, fill: { color: C.card }, color: C.white } },
      { text: 'Miqdor', options: { bold: true, fill: { color: C.card }, color: C.white, align: 'right' } }
    ],
    ['Pro Autopilot (30 mijoz × $29)', '$870 / oy'],
    ['Agency Scale (4 mijoz × $79)', '$316 / oy'],
    ['Yalpi Oylik Tushum (MRR)', '$1,186 / oy'],
    ['Cloud Server + DB (Render/VPS)', '-$25 / oy'],
    ['Email/SMS API + Domen + Monitoring', '-$20 / oy'],
    ['Toʻlov tizimi komissiyasi (~3.5%)', '-$42 / oy'],
    ['AI Support / Zaxira Bufer', '-$20 / oy'],
    [
      { text: 'SOF FOYDA (Net Profit, ~91%)', options: { bold: true, fill: { color: C.emerald }, color: '052E16' } },
      { text: '$1,079 / oy', options: { bold: true, fill: { color: C.emerald }, color: '052E16', align: 'right' } }
    ]
  ], {
    x: 7.25, y: 1.5, w: 5.45, h: 5.0,
    fontFace: 'Segoe UI', fontSize: 11.5, color: C.text,
    fill: { color: C.surface },
    border: { type: 'solid', color: C.border, pt: 1 },
    valign: 'middle'
  });
}

// ---------------- SLIDE 8: EGASIZ ISHLASH TIZIMI ----------------
{
  const s = pptx.addSlide();
  addHeader(s, '07 • "Egasiz Ishlash" Tizimi (Systemization)', 'Siz yoʻq boʻlsangiz ham biznes qanday toʻxtamaydi?', 8);

  addCard(s, {
    x: 0.6, y: 1.45, w: 5.9, h: 2.45, accent: C.indigo,
    title: '1. Avtonom Mijoz Jalb Qilish (Acquisition)',
    body: '• Bepul tarifdagi «Powered by TrustLoop» havolasi\n• SEO sahifalar (WordPress/Tilda/Klinika uchun vidjet)\n• Agentliklarga 30% doimiy (recurring) hamkorlik'
  });
  addCard(s, {
    x: 6.8, y: 1.45, w: 5.9, h: 2.45, accent: C.emerald,
    title: '2. Zero-Touch Onboarding & Delivery',
    body: '• Mijoz oʻzi roʻyxatdan oʻtadi (POST /api/workspaces)\n• Kod va havola 5 soniyada beriladi\n• Shadow-DOM vidjet barcha saytlarda bexato ishlaydi'
  });
  addCard(s, {
    x: 0.6, y: 4.15, w: 5.9, h: 2.45, accent: C.amber,
    title: '3. Avtopilot Toʻlov va Dunning',
    body: '• Stripe / LemonSqueezy / Payme webhooklari\n• Toʻlov oʻtmasa avtomatik qayta yechish + eslatma\n• Bekor qilinganda Free tarifga xavfsiz tushirish'
  });
  addCard(s, {
    x: 6.8, y: 4.15, w: 5.9, h: 2.45, accent: C.rose,
    title: '4. Self-Healing & Telegram Nazorati',
    body: '• Docker/Render `/health` orqali avtomatik restart\n• Cron Scheduler har soat takliflarni yuboradi\n• Haftalik KPI hisobot Telegramingizga keladi (haftada 15 daq nazorat)'
  });
}

// ---------------- SLIDE 9: 90 KUNLIK YO'L XARITASI ----------------
{
  const s = pptx.addSlide();
  addHeader(s, '08 • 90 Kunlik Yoʻl Xaritasi', '0 dan $1,000+ Sof Foydagacha Bosqichma-Bosqich Reja', 9);

  const phases = [
    {
      p: '1–30 Kun: Ishga Tushirish & Ilk 10 Mijoz',
      c: C.indigo,
      txt: '• Loyihani Render / VPS ga deploy qilish + Payme/Stripe ulash\n• 50 ta mahalliy klinika/oʻquv markazga tayyor demo vidjet bilan murojaat\n• 10 ta bepul + 5 ta Pro ($29) mijoz yigʻish → $145 MRR'
    },
    {
      p: '31–60 Kun: Agentliklar & PLG Tezlashuvi',
      c: C.amber,
      txt: '• 10 ta veb-studiya bilan 30% hamkorlik shartnomasi\n• Free tarif vidjetlaridan kelayotgan organik trafiklarni Pro ga aylantirish\n• 18 ta Pro + 2 ta Agency mijozga chiqish → $680 MRR'
    },
    {
      p: '61–90 Kun: $1,079+ Sof Foyda & Toʻliq Avtopilot',
      c: C.emerald,
      txt: '• 30 ta Pro + 4 ta Agency mijoz = $1,186 MRR ($1,079 sof foyda)\n• Kundalik supportni AI FAQ + yarim stavkali yordamchiga (SOP asosida) topshirish\n• Egasi haftasiga faqat Telegram KPI hisobotini tekshiradi'
    }
  ];

  phases.forEach((ph, i) => {
    addCard(s, {
      x: 0.6, y: 1.5 + i * 1.78, w: 12.1, h: 1.55,
      accent: ph.c, title: ph.p, body: ph.txt
    });
  });
}

// ---------------- SLIDE 10: TAYYOR TIZIM VA KEYINGI QADAM ----------------
{
  const s = pptx.addSlide();
  addHeader(s, '09 • Tayyor Infratuzilma', 'Loyiha ishlashi uchun hammasi qurib bitkazildi', 10);

  addCard(s, {
    x: 0.6, y: 1.5, w: 6.0, h: 4.9, accent: C.emerald,
    title: 'Bugun Tayyor Boʻlgan Qismlar',
    body: '✓ Full-Stack SaaS Backend (Node.js + Express + Persistent DB)\n✓ Avtonom Scheduler, Webhook Billing & Telegram Notifier\n✓ Zamonaviy Landing Page + Foyda Kalkulyatori\n✓ Real Boshqaruv Paneli (Dashboard) & Collector Sahifasi\n✓ 1 Qatorli Embeddable Shadow-DOM Widget (widget.js)\n✓ Dockerfile, render.yaml va Avtomatik Testlar'
  });
  addCard(s, {
    x: 6.85, y: 1.5, w: 5.85, h: 4.9, accent: C.indigo,
    title: 'Ishga Tushirish Uchun 3 Qadam',
    body: '1. Serverni yoqing: `npm start` yoki Render/VPS ga yuklang\n\n2. `.env` faylga `TELEGRAM_BOT_TOKEN` va Stripe/Payme kalitlarini kiriting\n\n3. `docs/OUTREACH_AND_SOP.md` dagi tayyor skriptlar bilan dastlabki 10 ta biznesga ulanish havolasini yuboring — qolganini tizimning oʻzi bajaradi!'
  });
}

const outPath = path.join(__dirname, '..', 'TrustLoop_Startup_Taqdimot.pptx');
pptx.writeFile({ fileName: outPath }).then((fileName) => {
  console.log('PPTX muvaffaqiyatli yaratildi:', fileName);
});
