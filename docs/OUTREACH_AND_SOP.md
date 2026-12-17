# TrustLoop — Sotuv Skriptlari, Agentlik Hamkorligi va Operatsion SOP

Bu hujjat biznes egasi ishtirokisiz ham sotuv va mijozlarga xizmat koʻrsatish jarayoni toʻxtamasligi uchun tayyor qoliplar (SOP) toʻplamidir.

---

## 1. Dastlabki 34 Mijozni Topish Uchun Tayyor Murojaat Skripti (Telegram / Email)

> **Kimga:** Stomatologiya klinikalari, oʻquv markazlar, goʻzallik salonlari rahbarlariga.
> **Sirli qurol:** Ularga quruq reklama emas, ularning nomi yozilgan **tayyor demo sahifa** yuboring!

**Matn:**
> Assalomu alaykum, [Ism]!
> [Biznes nomi] sayti va Google Maps sahifasini koʻrib chiqdim — xizmatingiz zoʻr ekan, lekin saytning oʻzida mijozlarning jonli sharhlari koʻrinmayapti va norozi mijozlar toʻgʻridan-toʻgʻri ochiq xaritalarga yozib qoʻyishi mumkin.
>
> Biz **TrustLoop** tizimida sizning klinikangiz uchun tayyor sharh yigʻuvchi sahifa va 1 qatorli sayt vidjetini yaratib qoʻydik:
> - 4–5★ sharhlar saytingizga avtomatik chiqadi + Google Maps ga yoʻnaltiriladi.
> - 1–3★ norozi fikrlar saytga chiqmay, faqat sizning Telegramingizga yuboriladi.
>
> Mana sizning tayyor demo havolangiz: `[APP_URL]/collect.html?w=[slug]`
> 14 kun mutlaqo bepul sinab koʻrishingiz mumkin, yoqsa oyiga $29. Ulab beraylikmi?

---

## 2. Veb-Agentliklar Uchun 30% Doimiy Hamkorlik Taklifi (Egasiz Sotuv Kanali)

Har bir veb-studiya oyiga 3–5 ta yangi biznes sayt yasaydi. Agar 5 ta agentlik sizning tizimingizni oʻz mijozlariga standart qilib qoʻysa, siz hech qachon sotuv qilmasdan oyiga 10–20 ta yangi mijoz olasiz.

**Shartlar:**
- Agentlik oʻz mijoziga TrustLoop oʻrnatadi (1 qator `<script>`).
- Mijoz Pro ($29/oy) toʻlaganda agentlikka har oy **$8.70 (30%)** passiv komissiya oʻtadi.
- 10 ta mijoz ulagan agentlik oʻzi uchun oyiga $87 passiv daromad oladi, sizga esa **$203/oy sof MRR** qoladi.

---

## 3. Egasiz Ishlash Uchun Haftalik Operatsion SOP (15 Daqiqalik Nazorat)

Agar tizim toʻliq avtomatlashgan boʻlsa, egasi (yoki yarim stavkali yordamchi) haftada faqat 1 marta quyidagini tekshiradi:
1. **Telegram KPI Hisoboti:** MRR, yangi roʻyxatdan oʻtganlar va server holati (`/health = ok`) normal ekanini tasdiqlash.
2. **Toʻlov Oʻtmagan Hisoblar (Dunning):** Avtomatik xatga javob bermagan 1-2 ta mijozga Telegramdan qisqa eslatma yuborish.
3. **Hamkor Agentliklar Toʻlovi:** Oy oxirida affiliate hisobotini koʻrib komissiyani oʻtkazish.

---

## 4. Texnik Qiyinchiliklar Boʻyicha Tezkor Qoʻllanma (VA / Support SOP)
- **Mijoz "Vidjet saytimda koʻrinmayapti" desa:**
  1. Dashboarddan `workspaceSlug` toʻgʻriligini tekshiring.
  2. Kamida 1 ta `approved` (4–5★) sharh borligiga ishonch hosil qiling.
  3. Mijozga `<script src=".../widget.js" data-workspace="SLUG" async></script>` kodini qayta yuboring.
- **Mijoz tarifni oʻzgartirmoqchi boʻlsa:**
  - Toʻlov havolasini yuboring; toʻlov oʻtishi bilan `/api/webhooks/billing` tarifni avtomatik yangilaydi.
