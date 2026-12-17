# TrustLoop — Avtonom Mijozlar Sharhlari va Ishonch Vidjeti Micro-SaaS

**TrustLoop** — oyiga **$1,079+ sof foyda** keltirishga moʻljallangan, egasiz ham 24/7 ishlaydigan toʻliq tizimlashtirilgan Micro-SaaS loyihasi.

## Loyiha Tarkibi
- `src/server.js` — Express API serveri, CORS-yoqilgan widget endpointi, self-serve onboarding, billing webhooklari.
- `src/automation.js` — Avtonom sikl dvigateli (avtomatik takliflar, Smart Reputation Router, Telegram KPI hisobotlari, dunning).
- `src/db.js` — Atomik saqlovchi JSON maʼlumotlar bazasi va tayyor demo maʼlumotlar (`data/db.json`).
- `public/index.html` — Startup Landing Page + jonli embed demo + oylik foyda kalkulyatori + 30 soniyalik roʻyxatdan oʻtish.
- `public/dashboard.html` — Boshqaruv paneli (MRR, sharhlar moderatsiyasi, webhook simulyatori, avtopilot jurnali).
- `public/collect.html` — Mijozlar uchun Smart Collector sahifasi (4–5★ ommaviy vidjet + Google Maps, 1–3★ yashirin himoya).
- `public/widget.js` — Istalgan saytga 1 qator kod bilan qoʻyiladigan Shadow-DOM embed vidjet.
- `TrustLoop_Startup_Taqdimot.pptx` — 10 slaydli professional pitch taqdimot (generator: `presentation/build_pptx.js`).
- `docs/BUSINESS_PLAN_AND_SYSTEMIZATION.md` — Moliyaviy model ($1,079/oy), egasiz ishlash arxitekturasi va 90 kunlik reja.
- `docs/OUTREACH_AND_SOP.md` — Tayyor sotuv skriptlari va operatsion SOP.

## Tezkor Ishga Tushirish
```bash
npm install
npm start
```
Brauzerda oching:
- Landing Page: `http://localhost:3000/`
- Admin Dashboard: `http://localhost:3000/dashboard.html`
- Demo Collector: `http://localhost:3000/collect.html?w=shifo-dental`

## PPTX Taqdimotni Qayta Yaratish
```bash
npm run pptx
```

## Avtomatik Testlarni Ishga Tushirish
```bash
npm test
```
