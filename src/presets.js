/* ============ provider presets ============ */
const PRESETS = {
  openai:    { name: 'OpenAI',     baseUrl: 'https://api.openai.com/v1',                            auth: 'bearer',  color: '#10a37f', docs: 'platform.openai.com' },
  anthropic: { name: 'Anthropic',  baseUrl: 'https://api.anthropic.com',                            auth: 'xapikey', color: '#d97757', docs: 'docs.anthropic.com' },
  gemini:    { name: 'Google Gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta',  auth: 'query',   color: '#4285f4', docs: 'ai.google.dev' },
  openrouter:{ name: 'OpenRouter', baseUrl: 'https://openrouter.ai/api',                            auth: 'bearer',  color: '#8b5cf6', docs: 'openrouter.ai' },
  groq:      { name: 'Groq',       baseUrl: 'https://api.groq.com/openai',                          auth: 'bearer',  color: '#f55036', docs: 'console.groq.com' },
  deepseek:  { name: 'DeepSeek',   baseUrl: 'https://api.deepseek.com/v1',                          auth: 'bearer',  color: '#4d6bfe', docs: 'deepseek.com' },
  mistral:   { name: 'Mistral',    baseUrl: 'https://api.mistral.ai/v1',                            auth: 'bearer',  color: '#fa520f', docs: 'mistral.ai' },
  xai:       { name: 'xAI (Grok)', baseUrl: 'https://api.x.ai/v1',                                  auth: 'bearer',  color: '#e2b714', docs: 'x.ai' },
  together:  { name: 'Together',   baseUrl: 'https://api.together.xyz/v1',                          auth: 'bearer',  color: '#0f6fff', docs: 'together.ai' },
  perplexity:{ name: 'Perplexity', baseUrl: 'https://api.perplexity.ai',                            auth: 'bearer',  color: '#20808d', docs: 'perplexity.ai' },
  cohere:    { name: 'Cohere',     baseUrl: 'https://api.cohere.com',                               auth: 'bearer',  color: '#39594d', docs: 'cohere.com' },
  ollama:    { name: 'Ollama',     baseUrl: 'http://localhost:11434/v1',                            auth: 'none',    color: '#a3a3a3', docs: 'ollama.com' },
  custom:    { name: 'Custom',     baseUrl: '',                                                     auth: 'bearer',  color: '#6d5cff', docs: '' },
};
/* guess a preset from a base URL */
function guessPreset(baseUrl) {
  try {
    const h = new URL(baseUrl).hostname;
    for (const [id, p] of Object.entries(PRESETS)) {
      if (id === 'custom') continue;
      if (h.includes(id === 'xai' ? 'api.x.ai' : id === 'gemini' ? 'generativelanguage' : id)) return id;
    }
    if (h.includes('generativelanguage')) return 'gemini';
  } catch {}
  return 'custom';
}
