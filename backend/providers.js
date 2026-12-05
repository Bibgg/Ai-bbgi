'use strict';

// BIGICO AI routes requests to third-party hosted model APIs.
// Provider credentials stay on the server and are never returned to clients.

const PROVIDERS = {
  groq: {
    label: 'Groq',
    envKey: 'GROQ_API_KEY',
    modelEnv: 'GROQ_MODEL',
    defaultModel: 'openai/gpt-oss-120b',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    protocol: 'openai'
  },
  gemini: {
    label: 'Google Gemini',
    envKey: 'GEMINI_API_KEY',
    modelEnv: 'GEMINI_MODEL',
    defaultModel: 'gemini-2.5-flash-lite',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/',
    protocol: 'gemini'
  },
  openrouter: {
    label: 'OpenRouter',
    envKey: 'OPENROUTER_API_KEY',
    modelEnv: 'OPENROUTER_MODEL',
    defaultModel: 'openrouter/free',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    protocol: 'openai'
  }
};

const clean = (value, max = 200) => typeof value === 'string' ? value.trim().slice(0, max) : '';

function availableProviders() {
  return Object.entries(PROVIDERS).filter(([id, config]) => {
    if (id === 'groq' && process.env.ENABLE_GROQ_PROVIDER !== 'true') return false;
    return Boolean(clean(process.env[config.envKey], 4000));
  })
    .map(([id, config]) => ({
      id,
      name: config.label,
      model: clean(process.env[config.modelEnv], 160) || config.defaultModel
    }));
}

function orderedProviders(preferred) {
  const available = availableProviders();
  if (preferred && preferred !== 'auto') {
    const selected = available.find((item) => item.id === preferred);
    if (!selected) {
      const error = new Error(`The selected provider "${preferred}" is not configured.`);
      error.status = 400;
      throw error;
    }
    return [selected, ...available.filter((item) => item.id !== selected.id)];
  }
  const configuredOrder = clean(process.env.AI_PROVIDER_ORDER, 200)
    .split(',').map((item) => item.trim().toLowerCase()).filter(Boolean);
  const order = configuredOrder.length ? configuredOrder : ['openrouter', 'gemini', 'groq'];
  return order.map((id) => available.find((item) => item.id === id)).filter(Boolean)
    .concat(available.filter((item) => !order.includes(item.id)));
}

async function fetchJson(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const raw = await response.text();
    let data;
    try { data = raw ? JSON.parse(raw) : {}; } catch { data = { raw }; }
    if (!response.ok) {
      const detail = data?.error?.message || data?.error || data?.message || `HTTP ${response.status}`;
      const error = new Error(String(detail).slice(0, 350));
      error.status = response.status;
      throw error;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function geminiContents(messages) {
  const system = messages.filter((item) => item.role === 'system').map((item) => item.content).join('\n\n');
  const contents = messages.filter((item) => item.role !== 'system').map((item) => ({
    role: item.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: item.content }]
  }));
  return { system, contents };
}

async function callProvider(provider, model, messages) {
  const config = PROVIDERS[provider];
  const key = clean(process.env[config.envKey], 4000);
  const timeoutMs = Math.max(5000, Number(process.env.AI_PROVIDER_TIMEOUT_MS || 45000));

  if (config.protocol === 'gemini') {
    const { system, contents } = geminiContents(messages);
    const payload = { contents, generationConfig: { temperature: 0.7 } };
    if (system) payload.systemInstruction = { parts: [{ text: system }] };
    const url = `${config.endpoint}${encodeURIComponent(model)}:generateContent`;
    const data = await fetchJson(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(payload)
    }, timeoutMs);
    const answer = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('');
    if (!answer || !answer.trim()) throw new Error('Gemini returned an empty response.');
    return answer.trim();
  }

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` };
  if (provider === 'openrouter') {
    headers['HTTP-Referer'] = clean(process.env.APP_PUBLIC_URL, 500) || 'https://github.com/Bibgg/Ai-bbgi';
    headers['X-Title'] = 'BIGICO AI';
  }
  const data = await fetchJson(config.endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ model, messages, temperature: 0.7, stream: false })
  }, timeoutMs);
  const answer = data?.choices?.[0]?.message?.content;
  if (typeof answer !== 'string' || !answer.trim()) throw new Error(`${config.label} returned an empty response.`);
  return answer.trim();
}

async function routeAi(messages, options = {}) {
  const candidates = orderedProviders(options.provider);
  if (!candidates.length) {
    const error = new Error('No AI provider is configured. Add at least one provider API key to the backend environment.');
    error.status = 503;
    throw error;
  }

  const failures = [];
  for (const candidate of candidates) {
    const config = PROVIDERS[candidate.id];
    // The model is selected from server-side configuration; clients cannot force arbitrary paid models.
    const model = clean(process.env[config.modelEnv], 160) || config.defaultModel;
    try {
      const answer = await callProvider(candidate.id, model, messages);
      return { answer, provider: candidate.id, providerName: config.label, model };
    } catch (error) {
      failures.push(`${candidate.id}: ${error.message}`);
      // Do not retry the same failing upstream. Move to the next configured provider.
    }
  }

  const error = new Error(`All configured AI providers failed. ${failures.join(' | ')}`);
  error.status = 503;
  throw error;
}

module.exports = { routeAi, availableProviders };
