const { GoogleGenAI } = require('@google/genai');

function getGeminiConfig() {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  const model = (process.env.GEMINI_MODEL || 'gemini-3.8-flash').trim();
  return { apiKey, model, enabled: Boolean(apiKey) };
}

async function askGemini(prompt) {
  const { apiKey, model, enabled } = getGeminiConfig();
  if (!enabled) {
    return null;
  }
  const ai = new GoogleGenAI({ vertexai: false, apiKey });
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      temperature: 0.7,
      maxOutputTokens: 350
    }
  });
  return (response && response.text ? response.text : '').trim();
}

async function generateReviewReply({ workspaceName, category, customerName, rating, text }) {
  const isPositive = Number(rating) >= 4;
  const prompt = isPositive
    ? `Siz "${workspaceName}" (${category || 'xizmat koʻrsatish'}) biznesining mijozlar bilan ishlash menejerisiz. Mijoz ${customerName} (${rating}/5★) shunday ijobiy sharh qoldirdi: "${text}". Oʻzbek tilida samimiy, qisqa (2-3 jumla) minnatdorchilik javobi yozing.`
    : `Siz "${workspaceName}" (${category || 'xizmat koʻrsatish'}) rahbarisiz. Mijoz ${customerName} (${rating}/5★) shunday norozi fikr bildirdi: "${text}". Oʻzbek tilida xushmuomala, uzr soʻrab muammoni hal qilishni taklif qiluvchi qisqa (2-3 jumla) shaxsiy javob yozing.`;

  try {
    const aiText = await askGemini(prompt);
    if (aiText) {
      return { source: 'gemini', model: getGeminiConfig().model, text: aiText };
    }
  } catch (err) {
    console.error('[Gemini Reply Error]', err.message);
  }

  // Fallback template when GEMINI_API_KEY is not configured yet
  const fallback = isPositive
    ? `Assalomu alaykum, ${customerName}! ${workspaceName} haqidagi iliq fikringiz uchun katta rahmat! Sizni yana kutib qolamiz.`
    : `Assalomu alaykum, ${customerName}. Bildirgan fikringiz uchun rahmat va noqulaylik uchun uzr soʻraymiz. Vaziyatni shaxsan nazoratga oldik — tez orada siz bilan bogʻlanib buni hal qilamiz.`;

  return { source: 'template_fallback', model: null, text: fallback };
}

async function generateSocialPost({ workspaceName, category, customerName, rating, text }) {
  const prompt = `Siz SMM mutaxassisisiz. "${workspaceName}" (${category || 'biznes'}) haqida mijoz ${customerName} (${rating}/5★) shunday fikr qoldirdi: "${text}". Shu sharh asosida Instagram va Telegram kanal uchun ishonch uygʻotuvchi, qisqa va chiroyli oʻzbekcha post matni (sarlavha + sharh iqtibosi + chaqiriq + 3 ta hashtag) yozib bering.`;

  try {
    const aiText = await askGemini(prompt);
    if (aiText) {
      return { source: 'gemini', model: getGeminiConfig().model, text: aiText };
    }
  } catch (err) {
    console.error('[Gemini Post Error]', err.message);
  }

  const fallback = `⭐ Mijozlarimiz ishonchi — bizning eng katta yutugʻimiz!\n\n"${text}" — ${customerName} (${rating}★)\n\n${workspaceName} xizmatlaridan foydalanish uchun hoziroq bogʻlaning!\n#ishonch #mijozlarfikri #sifat`;
  return { source: 'template_fallback', model: null, text: fallback };
}

async function analyzeNegativeAlert({ workspaceName, customerName, rating, text }) {
  const prompt = `Biznes: "${workspaceName}". Mijoz ${customerName} (${rating}/5★) shikoyat yozdi: "${text}". 1) Asosiy muammo nima ekanini 1 qisqa jumlada ayting. 2) Mijozni qaytarish uchun 1 ta aniq tavsiya bering. Faqat oʻzbek tilida, juda qisqa yozing.`;

  try {
    const aiText = await askGemini(prompt);
    if (aiText) {
      return { source: 'gemini', text: aiText };
    }
  } catch (_) {
    // Ignore errors in background alert enrichment
  }
  return null;
}

module.exports = {
  getGeminiConfig,
  generateReviewReply,
  generateSocialPost,
  analyzeNegativeAlert
};
