# TrustLoop — Serverga Chiqarish (Deploy) va Telegram Botni Yoqish Qoʻllanmasi

## Qaysi server / hosting eng yaxshi?
**TrustLoop** ichida doimiy ishlaydigan Telegram bot (`long-polling`), har soatlik avtomatik rejalashtiruvchi (`scheduler`) va JSON maʼlumotlar bazasi (`data/db.json`) mavjud. Shu sababli serverless (masalan, oddiy Vercel Functions) oʻrniga **doimiy Node.js Web Service** eng yaxshi tanlov:

1. **Render.com (Eng osoni — bepul boshlash mumkin):** Loyihada tayyor `render.yaml` bor.
2. **Railway.app (Eng barqarori — doimiy uxlab qolmaydi, ~$5/oy):** `Procfile` va `package.json` tayyor.
3. **Ubuntu VPS (Masalan, Hetzner/DigitalOcean ~$4–$6/oy) + Docker:** Eng yuqori nazorat (`Dockerfile` tayyor).

---

## 1-Qadam: Telegram Botni 60 Soniyada Yaratish va Ulash
Loyiha ichida toʻliq boshqaruv boti ([src/telegram-bot.js](file:///C:/Users/User/.gemini/antigravity/scratch/trustloop-saas/src/telegram-bot.js)) allaqachon yozilgan!

1. Telegramda **@BotFather** ni oching va `/newbot` yuboring.
2. Bot nomini (masalan, `TrustLoop Autopilot`) va username (`trustloop_uz_bot`) kiriting.
3. @BotFather bergan **HTTP API Token** ni nusxalang (masalan: `123456:ABC-DEF...`).
4. Loyiha papkasida `.env.example` dan nusxa olib `.env` fayl yarating va tokenni yozing:
   ```env
   TELEGRAM_BOT_TOKEN=123456:ABC-DEF...
   APP_URL=https://sizning-saytingiz.onrender.com
   ```
5. Serverni ishga tushiring va oʻzingizning Telegram botingizga `/start` yuboring:
   - Bot sizning `chat_id` raqamingizni **avtomatik eslab qoladi**!
   - Bot buyruqlari:
     - `/kpi` — Joriy MRR, sof foyda va maqsad holati
     - `/alerts` — 1–3★ yashirin salbiy fikrlar
     - `/workspaces` — Faol bizneslar va collector havolalari
     - `/cycle` — Avtopilot siklini darhol yuritish
     - `/newbiz Klinika Nomi` — Telegram ichidan yangi biznes yaratish

---

## 2-Qadam: GitHub + Render / Railway ga Deploy Qilish
Loyiha papkasida Git allaqachon sozlangan (`git init` + commit tayyor).

### Variant A: Render.com orqali (Bepul boshlash)
1. GitHub da yangi boʻsh repository oching (masalan `trustloop-saas`) va ushbu papkani yuklang:
   ```powershell
   git remote add origin https://github.com/SIZNING_USERNAME/trustloop-saas.git
   git push -u origin master
   ```
2. [Render.com](https://render.com) ga kiring → **New +** → **Blueprint** (yoki **Web Service**) → GitHub repository ni tanlang.
3. Render `render.yaml` ni avtomatik oʻqiydi. **Environment Variables** boʻlimida `TELEGRAM_BOT_TOKEN` va `APP_URL` ni kiriting.
4. **Deploy** bosing — 2 daqiqada sayt + Telegram bot 24/7 ishga tushadi!

> **Muhim eslatma (Render Free rejim):** Render bepul tarifida 15 daqiqa trafik boʻlmasa uxlab qoladi. Doimiy uygʻoq turishi uchun bepul [UptimeRobot.com](https://uptimerobot.com) da har 5 daqiqada `https://sizning-saytingiz.onrender.com/health` manzilini tekshirishni yoqib qoʻying — shunda tizim ham, Telegram bot ham 24/7 toʻxtamasdan ishlaydi.

### Variant B: Railway.app orqali (Tavsiya etiladi)
1. Railway da **New Project → Deploy from GitHub repo** ni tanlang.
2. Variables boʻlimida `TELEGRAM_BOT_TOKEN` va `APP_URL` ni kiriting.
3. Railway `Procfile` (`web: node src/server.js`) orqali darhol ishga tushiradi.

### Variant C: VPS Serverda Docker bilan (1 buyruq)
```bash
docker build -t trustloop-saas .
docker run -d --name trustloop --restart=always -p 80:3000 --env-file .env -v $(pwd)/data:/app/data trustloop-saas
```
