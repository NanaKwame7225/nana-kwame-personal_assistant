'use strict';
const http = require('node:http');

const HOST = '127.0.0.1';
const PORT = Number(process.env.NANACORE_PORT || 3210);
const OLLAMA = process.env.OLLAMA_URL || 'http://127.0.0.1:11434';
const ORIGINS = new Set([
  'https://nanaai-workspace.pages.dev',
  'https://nanakwame7225.github.io',
  'http://localhost',
  'http://127.0.0.1'
]);

function send(res, status, body) {
  const data = Buffer.from(JSON.stringify(body));
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': data.length,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(data);
}

function cors(req, res) {
  const origin = req.headers.origin || '';
  if (ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '600');
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 2 * 1024 * 1024) throw new Error('Request is too large (2 MB maximum).');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

async function ollama(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 180000);
  try {
    return await fetch(OLLAMA + path, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

const server = http.createServer(async (req, res) => {
  cors(req, res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  const url = new URL(req.url, 'http://' + HOST + ':' + PORT);

  if (req.method === 'GET' && url.pathname === '/health') {
    try {
      const response = await ollama('/api/tags');
      if (!response.ok) return send(res, 503, { ok: false, engine: 'NanaCore', reason: 'Ollama is not ready.' });
      const data = await response.json();
      const models = (data.models || []).map(m => m.name);
      return send(res, 200, { ok: true, engine: 'NanaCore', runtime: 'Ollama', models, selectedModel: process.env.NANACORE_MODEL || models[0] || null });
    } catch (error) {
      return send(res, 503, { ok: false, engine: 'NanaCore', reason: 'Local model runtime is unavailable.' });
    }
  }

  if (req.method === 'POST' && url.pathname === '/v1/chat/completions') {
    try {
      const input = await readJson(req);
      const messages = Array.isArray(input.messages) ? input.messages : [];
      const model = String(input.model || process.env.NANACORE_MODEL || '').trim();
      if (!messages.length) return send(res, 400, { error: { message: 'At least one chat message is required.' } });
      const ollamaMessages = messages.map(m => ({
        role: ['system', 'user', 'assistant'].includes(m.role) ? m.role : 'user',
        content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content || '')
      }));
      const response = await ollama('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: model || undefined,
          messages: ollamaMessages,
          stream: false,
          options: { temperature: 0.35, num_ctx: 8192, num_predict: Math.min(Number(input.max_tokens) || 1800, 4096) }
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) return send(res, response.status, { error: { message: result.error || 'Local model request failed.' } });
      const content = result.message && result.message.content ? result.message.content : '';
      return send(res, 200, {
        id: 'nanacore-local-' + Date.now(),
        object: 'chat.completion',
        created: Math.floor(Date.now() / 1000),
        model: result.model || model || 'local',
        choices: [{ index: 0, message: { role: 'assistant', content }, finish_reason: 'stop' }],
        usage: { prompt_tokens: result.prompt_eval_count || 0, completion_tokens: result.eval_count || 0, total_tokens: (result.prompt_eval_count || 0) + (result.eval_count || 0) },
        local: true
      });
    } catch (error) {
      const status = /too large/i.test(error.message) ? 413 : 400;
      return send(res, status, { error: { message: error.name === 'AbortError' ? 'Local model timed out.' : error.message || 'Local engine error.' } });
    }
  }

  return send(res, 404, { error: { message: 'Not found.' } });
});

server.listen(PORT, HOST, () => {
  console.log('NanaCore local bridge listening at http://' + HOST + ':' + PORT);
});
