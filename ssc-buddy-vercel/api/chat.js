
// SSC Buddy on Vercel: Gemini serverless function.
const fs = require('fs');
const path = require('path');

const MODEL = 'gemini-2.5-flash';
const ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);

const MAX_MESSAGES = 20;
const MAX_CHARS = 1500;

const hits = new Map();

function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(t => now - t < 60000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 20;
}

function buildSystem() {
  const prompt = fs.readFileSync(
    path.join(process.cwd(), 'system-prompt.txt'), 'utf8'
  );
  const kb = fs.readFileSync(
    path.join(process.cwd(), 'knowledge-base.md'), 'utf8'
  );
  return prompt.replace('{{KNOWLEDGE_BASE}}', kb);
}

function validate(body) {
  const m = body && body.messages;
  if (!Array.isArray(m) || !m.length || m.length > MAX_MESSAGES) return null;

  const out = [];
  for (const x of m) {
    if (!x || (x.role !== 'user' && x.role !== 'assistant') ||
        typeof x.content !== 'string') return null;
    if (x.content.length > MAX_CHARS * 3) return null;

    out.push({
      role: x.role,
      content: x.role === 'user'
        ? x.content.slice(0, MAX_CHARS)
        : x.content
    });
  }

  if (out[0].role !== 'user' || out[out.length - 1].role !== 'user') {
    return null;
  }

  return out;
}

module.exports = async (req, res) => {
  const origin = req.headers.origin;

  if (origin && (ORIGINS.includes(origin) || ORIGINS.includes('*'))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  }

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method' });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: 'server' });
  }

  const ip = String(req.headers['x-forwarded-for'] || '')
    .split(',')[0].trim() || 'unknown';

  if (limited(ip)) {
    return res.status(429).json({ error: 'rate_limited' });
  }

  const messages = validate(req.body);
  if (!messages) {
    return res.status(400).json({ error: 'bad_request' });
  }

  try {
    const contents = messages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildSystem() }]
          },
          contents,
          generationConfig: {
            maxOutputTokens: 1000
          }
        })
      }
    );

    if (!response.ok) {
      console.error('Gemini error:', response.status, await response.text());
      return res.status(502).json({ error: 'upstream' });
    }

    const data = await response.json();
    const reply = (data.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || '')
      .join('\n');

    if (!reply) {
      return res.status(502).json({ error: 'empty_response' });
    }

    return res.status(200).json({ reply });

  } catch (error) {
    console.error('Server error:', error);
    return res.status(500).json({ error: 'server' });
  }
};
