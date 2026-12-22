// ============================================================================
// IRONPULSE — Módulo de IA (Análise de Prato por Foto / Texto via Gemini ou Local)
// ============================================================================
import { FOOD_DB } from './data.js?v=5';

const SYNONYMS = [
  { key: 'frango',     rx: /frango|peito|galinha|file de frango/i },
  { key: 'arroz',      rx: /arroz/i },
  { key: 'feijao',     rx: /feij[aã]o/i },
  { key: 'patinho',    rx: /carne|patinho|bife|moida|mo[ií]da|alcatra|contra/i },
  { key: 'ovo',        rx: /ovo|ovos|omelete/i },
  { key: 'batatadoce', rx: /batata\s*doce|batata/i },
  { key: 'macarrao',   rx: /macarr[aã]o|massa|espaguete/i },
  { key: 'whey',       rx: /whey|shake|proteina|prote[ií]na/i },
  { key: 'aveia',      rx: /aveia/i },
  { key: 'banana',     rx: /banana/i },
  { key: 'pao',        rx: /p[aã]o|torrada|sanduiche/i },
  { key: 'tilapia',    rx: /til[aá]pia|peixe|salm[aã]o|atum/i },
  { key: 'azeite',     rx: /azeite|[oó]leo/i },
  { key: 'salada',     rx: /salada|legume|verdura|br[oó]colis|alface|tomate/i },
  { key: 'iogurte',    rx: /iogurte/i },
  { key: 'cuscuz',     rx: /cuscuz/i }
];

export function calcItemMacros(food, grams) {
  const g = Math.max(1, Number(grams) || food.defaultG || 100);
  const f = g / 100;
  const p = Math.round(food.p * f * 10) / 10;
  const c = Math.round(food.c * f * 10) / 10;
  const fat = Math.round(food.f * f * 10) / 10;
  // Reconciliação exata 4/4/9 para nunca dar diferença entre macros e calorias
  const kcal = Math.round(p * 4 + c * 4 + fat * 9);
  return {
    name: food.name,
    grams: Math.round(g),
    kcal,
    p,
    c,
    f: fat,
    per100: { kcal: Math.round(food.p * 4 + food.c * 4 + food.f * 9), p: food.p, c: food.c, f: food.f }
  };
}

// Parser local inteligente (funciona 100% offline/sem chave API)
function localEstimateMeal(description = '', hasPhoto = false) {
  const items = [];
  const text = (description || '').trim();

  if (text) {
    const parts = text.split(/[,;\n+]|(?:\s+e\s+)/i).map((s) => s.trim()).filter(Boolean);
    for (const part of parts) {
      const gMatch = part.match(/(\d+(?:[.,]\d+)?)\s*(g|gr|ml|un|ovos?)/i);
      let matchedFood = null;
      for (const syn of SYNONYMS) {
        if (syn.rx.test(part)) {
          matchedFood = FOOD_DB.find((x) => x.id === syn.key);
          break;
        }
      }
      if (matchedFood) {
        let grams = matchedFood.defaultG;
        if (gMatch) {
          const num = parseFloat(gMatch[1].replace(',', '.'));
          const unit = gMatch[2].toLowerCase();
          grams = (unit === 'un' || unit.startsWith('ovo')) ? num * 50 : num;
        }
        items.push(calcItemMacros(matchedFood, grams));
      }
    }
  }

  // Se o usuário enviou só a foto sem texto e sem chave Gemini, retorna prato-base editável
  if (!items.length && hasPhoto) {
    ['arroz', 'frango', 'feijao', 'salada'].forEach((id) => {
      const food = FOOD_DB.find((x) => x.id === id);
      if (food) items.push(calcItemMacros(food, food.defaultG));
    });
  }

  return {
    source: 'local',
    note: hasPhoto
      ? 'Estimativa rápida (configure sua chave gratuita Gemini no Perfil para visão computacional real da foto — você pode ajustar as gramas abaixo).'
      : 'Alimentos identificados pela tabela TACO/BR. Ajuste as gramas se quiser.',
    items
  };
}

// Chamada real ao Gemini Vision quando a chave API está configurada
export async function analyzeMealWithAI({ apiKey, imageDataUrl, description }) {
  if (!apiKey || !apiKey.trim()) {
    return localEstimateMeal(description, Boolean(imageDataUrl));
  }

  const prompt = `Você é um nutricionista esportivo brasileiro. Analise a refeição ${imageDataUrl ? 'na imagem' : ''} ${description ? `com a descrição: "${description}"` : ''}.
Retorne APENAS um JSON válido sem markdown no formato:
{"items":[{"name":"Nome do alimento","grams":180,"kcal":286,"p":57.6,"c":0,"f":4.5}]}
Use porções realistas brasileiras (tabela TACO).`;

  const parts = [{ text: prompt }];
  if (imageDataUrl && imageDataUrl.includes(',')) {
    const [meta, b64] = imageDataUrl.split(',');
    const mimeType = (meta.match(/data:(.*?);/) || [])[1] || 'image/jpeg';
    parts.push({ inline_data: { mime_type: mimeType, data: b64 } });
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
        })
      }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(rawText.replace(/```json|```/g, '').trim());
    const items = (parsed.items || []).map((it) => {
      const g = Math.max(1, Number(it.grams) || 100);
      return {
        name: String(it.name || 'Alimento'),
        grams: Math.round(g),
        kcal: Math.round(Number(it.kcal) || 0),
        p: Math.round((Number(it.p) || 0) * 10) / 10,
        c: Math.round((Number(it.c) || 0) * 10) / 10,
        f: Math.round((Number(it.f) || 0) * 10) / 10,
        per100: {
          kcal: ((Number(it.kcal) || 0) / g) * 100,
          p: ((Number(it.p) || 0) / g) * 100,
          c: ((Number(it.c) || 0) / g) * 100,
          f: ((Number(it.f) || 0) / g) * 100
        }
      };
    });
    if (!items.length) return localEstimateMeal(description, Boolean(imageDataUrl));
    return { source: 'gemini', note: 'Analisado via Gemini Vision IA. Ajuste as gramas se desejar.', items };
  } catch (err) {
    const fb = localEstimateMeal(description, Boolean(imageDataUrl));
    fb.note = `Fallback local usado (${err.message}). Ajuste as gramas abaixo.`;
    return fb;
  }
}
