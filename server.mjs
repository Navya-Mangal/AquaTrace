import { createServer as createViteServer } from 'vite';
import http from 'node:http';

const port = Number(process.env.PORT || 5173);
const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1_000_000) reject(new Error('Request is too large'));
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
const server = http.createServer(async (req, res) => {
  if (req.url === '/api/health' && req.method === 'GET') {
    return json(res, 200, { configured: Boolean(apiKey), model });
  }

  if (req.url === '/api/analyze' && req.method === 'POST') {
    if (!apiKey) return json(res, 503, { error: 'GEMINI_API_KEY is not configured on the server.' });

    try {
      const request = JSON.parse(await readBody(req));
      if (!request.prompt || typeof request.prompt !== 'string') {
        return json(res, 400, { error: 'A prompt is required.' });
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: 'You are AquaTrace Maritime AI. Analyze only the supplied evidence. Clearly separate observed facts, model-supported inferences, and uncertainty. Never claim certainty about a future spill or accuse a vessel without evidence. For forecasts, provide a probability band, time horizon, geographic risk area, evidence, caveats, and recommended monitoring actions. Do not invent live data, satellite imagery, weather, or historical incidents.' }]
            },
            contents: [{ role: 'user', parts: [{ text: request.prompt }] }],
            generationConfig: { temperature: 0.2, maxOutputTokens: 1200 }
          })
        }
      );

      const payload = await response.json();
      if (!response.ok) return json(res, response.status, { error: payload.error?.message || 'Gemini request failed.' });
      const text = payload.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('') || 'Gemini returned no analysis.';
      return json(res, 200, { text, model });
    } catch (error) {
      return json(res, 500, { error: error.message || 'Unable to analyze request.' });
    }
  }

  vite.middlewares(req, res, () => {
    res.statusCode = 404;
    res.end('Not found');
  });
});

server.listen(port, () => {
  console.log(`AquaTrace running at http://localhost:${port}`);
});
