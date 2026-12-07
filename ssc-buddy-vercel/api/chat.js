// SSC Buddy on Vercel: serverless function. The API key stays in Vercel environment variables.
const fs = require('fs');
const path = require('path');

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
const MAX_MESSAGES = 20, MAX_CHARS = 1500;

// Best-effort limiter (per warm instance). For strict limits also enable Vercel Firewall rate limiting.
const hits = new Map();
function limited(ip) {
  const now = Date.now(), arr = (hits.get(ip) || []).filter(t => now - t < 60000);
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 20;
}

function buildSystem() {
  const prompt = fs.readFileSync(path.join(process.cwd(), 'system-prompt.txt'), 'utf8');
  const kb = fs.readFileSync(path.join(process.cwd(), 'knowledge-base.md'), 'utf8');
  return prompt.replace('{{KNOWLEDGE_BASE}}', kb);
}

function validate(body) {
  const m = body && body.messages;
  if (!Array.isArray(m) || !m.length || m.length > MAX_MESSAGES) return null;
  const out = [];
  for (const x of m) {
    if (!x || (x.role !== 'user' && x.role !== 'assistant') || typeof x.content !== 'string') return null;
    if (x.content.length > MAX_CHARS * 3) return null;
    out.push({ role: x.role, content: x.role === 'user' ? x.content.slice(0, MAX_CHARS) : x.content });
  }
  if (out[0].role !== 'user' || out[out.length - 1].role !== 'user') return null;
  return out;
}

module.exports = async (req, res) => {
  const o = req.headers.origin;
  if (o && (ORIGINS.includes(o) || ORIGINS.includes('*'))) {
    res.setHeader('Access-Control-Allow-Origin', o);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: 'server' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ error: 'rate_limited' });

  const messages = validate(req.body);
  if (!messages) return res.status(400).json({ error: 'bad_request' });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: 1000, system: buildSystem(), messages })
    });
    if (!r.ok) { console.error('Anthropic error', r.status, await r.text()); return res.status(502).json({ error: 'upstream' }); }
    const data = await r.json();
    const reply = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n');
    res.status(200).json({ reply });
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }); }
};
