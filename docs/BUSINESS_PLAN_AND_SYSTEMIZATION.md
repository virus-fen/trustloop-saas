# TrustLoop — Oylik $1,000+ Sof Foyda Keltiruvchi Avtonom Startup Rejasi

## 1. Loyiha Mohiyati
**TrustLoop** — bizneslar (stomatologiya va klinikalar, oʻquv markazlari, goʻzallik salonlari, xizmat koʻrsatish kompaniyalari, SaaS va e-commerce saytlar) uchun mijozlar sharhini avtomatik yigʻuvchi, salbiy fikrlarni ommaviy maydondan himoyalovchi va saytga 1 qatorli kod bilan jonli ishonch vidjetini joylovchi **Micro-SaaS** platformasi.

### Nega aynan shu model?
1. **Yuqori yopishqoqlik (Low Churn):** Mijoz saytiga `<script src=".../widget.js">` kodini qoʻygandan keyin uni oʻchirib tashlamaydi — bu har oylik barqaror obuna (MRR) degani.
2. **Nol qoʻl mehnati (Zero-Touch Delivery):** Dasturiy mahsulot boʻlgani uchun har bir yangi mijozga alohida xodim yoki sizning vaqtingiz ketmaydi.
3. **Oʻrnatilgan Viral Oʻsish (Product-Led Growth):** Bepul tarifdagi barcha vidjetlar ostida `⚡ Powered by TrustLoop` havolasi turadi. Mijozning oʻz veb-trafigi sizga bepul yangi mijozlar olib keladi.

---

## 2. Moliyaviy Matematika — Oyiga $1,079 Sof Foyda

| Koʻrsatkich | Hisob-kitob | Oylik summa |
| :--- | :--- | ---: |
| **Pro Autopilot tarifi** | 30 ta biznes × $29/oy | **$870** |
| **Agency Scale tarifi** | 4 ta agentlik/tarmoq × $79/oy | **$316** |
| **Jami Yalpi Daromad (MRR)** | **34 ta pullik mijoz** | **$1,186** |
| Cloud Server + DB (Render/VPS) | Avto-masshtablanuvchi | -$25 |
| Transaksion Email/SMS + Domen | Resend/Postmark + .uz/.com | -$20 |
| Toʻlov tizimi komissiyasi (~3.5%) | Stripe / LemonSqueezy / Payme | -$42 |
| AI FAQ / Monitoring / Zaxira | Avtonom qoʻllab-quvvatlash | -$20 |
| **SOF FOYDA (Net Profit)** | **~91% Sof Marja** | **$1,079 / oy** |

> **Yillik sof foyda:** ~$12,948/yil. Agar mijozlar soni 70 taga yetsa, xarajat deyarli oʻzgarmagan holda sof foyda ~$2,200+/oy ga chiqadi.

---

## 3. "Siz Yoʻq Boʻlsangiz Ham Ishlaydigan" 4 Qatlamli Tizim

### 1-qatlam: Avtonom Mijoz Jalb Qilish (Acquisition)
- **Viral PLG Badge:** Free tarifdagi har bir vidjet (`public/widget.js`) sizning saytingizga bepul havola beradi.
- **Agentlik Hamkorlik Dasturi (30% Recurring):** Veb-studiyalar va targetologlar oʻz mijozlariga TrustLoop oʻrnatadi va har oy obunadan 30% ulush oladi. Bu sizning oʻrningizga doimiy sotuv boʻlimi boʻlib ishlaydi.
- **Programmatic SEO:** "Klinika uchun sharhlar vidjeti", "WordPress testimonial widget" kabi maqolalar doimiy organik trafik keltiradi.

### 2-qatlam: Zero-Touch Onboarding (Qoʻlsiz Ulanish)
- Mijoz [index.html](file:///C:/Users/User/.gemini/antigravity/scratch/trustloop-saas/public/index.html) da «Bepul Boshlash» tugmasini bosadi.
- `POST /api/workspaces` avtomatik ravishda uning shaxsiy kabinetini, `collect.html?w=...` havolasini va 1 qatorli `<script>` kodini beradi.

### 3-qatlam: Avtopilot Mahsulot & Smart Routing
- **Scheduler (`src/automation.js`):** Har soatda navbatdagi mijozlarga avtomatik sharh takliflarini yuboradi.
- **Smart Reputation Router:**
  - **4–5★:** Avtomatik saytdagi jonli vidjetga chiqariladi + Google Maps / 2GIS havolasiga yoʻnaltiriladi.
  - **1–3★:** Ommaviy vidjetdan yashiriladi (`private_alert`) va biznes egasiga shaxsiy ogohlantirish ketadi.

### 4-qatlam: Self-Healing Texnik Nazorat & Avtomatik Billing
- **Billing Webhooks (`POST /api/webhooks/billing`):** Toʻlov oʻtganda tarif avtomatik yoqiladi; karta ishlamay qolsa dunning (qayta yechish + eslatma) ishlaydi.
- **Self-Healing (`Dockerfile`, `render.yaml`, `/health`):** Server qotib qolsa hosting avtomatik qayta ishga tushiradi.
- **Telegram KPI Digest:** Siz faqat Telegramingizga keladigan kunlik/haftalik hisobotni koʻrib turasiz (haftasiga 15 daqiqa nazorat). Agar kerak boʻlsa, support xabarlarini $100–$150/oy masofaviy yordamchiga (SOP boʻyicha) topshirish mumkin — shunda ham sof foyda ~$930–$980 atrofida qoladi yoki 40 ta mijoz bilan yana $1,100+ boʻladi.

---

## 4. 90 Kunlik Ishga Tushirish Rejasi

1. **1–14 kun (Texnik & Toʻlov):**
   - Loyihani Render.com, Railway yoki VPS ga joylash (`render.yaml` / `Dockerfile` tayyor).
   - Domen ulash (`trustloop.uz` yoki `gettrustloop.com`) va `.env` ga `TELEGRAM_BOT_TOKEN` + Payme/Stripe webhook kalitlarini kiritish.
2. **15–45 kun (Ilk 10–15 Pullik Mijoz):**
   - `docs/OUTREACH_AND_SOP.md` dagi skript orqali 100 ta klinika va oʻquv markaziga **tayyor demo havola** bilan chiqish (14 kun bepul Pro sinov).
   - 5 ta veb-agentlik bilan 30% hamkorlikni yoʻlga qoʻyish.
3. **46–90 kun ($1,079/oy Sof Foydaga Chiqish):**
   - Viral PLG havola va agentliklar orqali 30 Pro + 4 Agency mijozga yetish.
   - Barcha koʻp beriladigan savollarni yordam sahifasiga joylab, tizimni toʻliq avtopilot rejimiga oʻtkazish.
