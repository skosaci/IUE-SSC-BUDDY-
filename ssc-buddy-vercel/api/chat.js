
const fs = require('fs');
const path = require('path');

// SSC Buddy - Gemini API connection

const MODEL = 'gemini-3.5-flash-lite';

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

// Read SSC instructions and information
function buildSystem() {
  const base = path.join(process.cwd(), 'ssc-buddy-vercel');

  const prompt = fs.readFileSync(
    path.join(base, 'system-prompt.txt'),
    'utf8'
  );

  const knowledge = fs.readFileSync(
    path.join(base, 'knowledge-base.md'),
    'utf8'
  );

  return prompt.replace('{{KNOWLEDGE_BASE}}', knowledge);
}

// Check incoming messages
function validate(body) {
  const messages = body && body.messages;

  if (
    !Array.isArray(messages) ||
    !messages.length ||
    messages.length > MAX_MESSAGES
  ) {
    return null;
  }

  const result = [];

  for (const message of messages) {
    if (
      !message ||
      !['user', 'assistant'].includes(message.role) ||
      typeof message.content !== 'string'
    ) {
      return null;
    }

    if (message.content.length > MAX_CHARS * 3) {
      return null;
    }

    result.push({
      role: message.role,
      content: message.role === 'user'
        ? message.content.slice(0, MAX_CHARS)
        : message.content
    });
  }

  if (
    result[0].role !== 'user' ||
    result[result.length - 1].role !== 'user'
  ) {
    return null;
  }

  return result;
}

// Main serverless function
module.exports = async (req, res) => {
  const origin = req.headers.origin;

  if (origin && (ORIGINS.includes(origin) || ORIGINS.includes('*'))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  }

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method' });
  }

  if (!process.env.GEMINI_API_KEY) {
    console.error('GEMINI_API_KEY is missing');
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
    const contents = messages.map(message => ({
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: message.content }]
    }));

    const systemInstruction = buildSystem();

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
            parts: [{ text: systemInstruction }]
          },
          contents,
          generationConfig: {
            maxOutputTokens: 1000
          }
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', response.status, errorText);

      return res.status(502).json({ error: 'upstream' });
    }

    const data = await response.json();

    const reply = (data.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || '')
      .join('\n');

    if (!reply) {
      console.error('Gemini returned an empty response');
      return res.status(502).json({ error: 'empty_response' });
    }

    return res.status(200).json({ reply });

  } catch (error) {
    console.error('SSC Buddy server error:', error);

    return res.status(500).json({ error: 'server' });
  }
};
