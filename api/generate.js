// ════════════════════════════════════════════════════════════════════
//  AXIS — BACKEND FUNCTION  (Vercel / Netlify serverless)
// ════════════════════════════════════════════════════════════════════
//
//  This is the ONLY thing that talks to Anthropic. It:
//    1. Receives { module, profile, userMessage } from your front-end
//    2. Looks up the matching system prompt (from prompts.js)
//    3. Calls the Anthropic API using your SECRET key
//    4. Returns the generated text to the browser
//
//  Your API key is NEVER in the browser. It lives in an environment
//  variable (ANTHROPIC_API_KEY) that you set in your host's dashboard.
//
//  DEPLOY (Vercel):
//    - Put this file at  /api/generate.js
//    - In Vercel project settings → Environment Variables, add:
//         ANTHROPIC_API_KEY = sk-ant-...your key...
//    - Deploy. Your endpoint becomes  https://your-app.vercel.app/api/generate
//
// ════════════════════════════════════════════════════════════════════

const { buildSystemPrompt } = require('./prompts.js');

module.exports = async function handler(req, res) {
  // --- CORS (so the browser can call this) ---
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    // Vercel parses JSON automatically; Netlify may pass a string body.
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { module: moduleKey, profile = {}, userMessage = '' } = body || {};

    if (!moduleKey)   return res.status(400).json({ error: 'Missing "module"' });
    if (!userMessage) return res.status(400).json({ error: 'Missing "userMessage"' });

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey)      return res.status(500).json({ error: 'Server missing ANTHROPIC_API_KEY' });

    // Build the system prompt for this module ("Project as connector")
    const systemPrompt = buildSystemPrompt(moduleKey, profile);

    // Call Anthropic
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1200,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    const data = await anthropicRes.json();

    if (data.error) {
      return res.status(502).json({ error: data.error.message || 'Anthropic API error' });
    }

    const text = (data.content || []).map(b => b.text || '').join('');
    return res.status(200).json({ text });

  } catch (err) {
    return res.status(500).json({ error: err.message || 'Unknown server error' });
  }
};
