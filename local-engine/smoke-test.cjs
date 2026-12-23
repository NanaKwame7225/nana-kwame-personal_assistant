'use strict';
const assert = require('node:assert/strict');
const http = require('node:http');
const { spawn } = require('node:child_process');
const path = require('node:path');

(async () => {
  const fakeOllama = http.createServer(async (req, res) => {
    if (req.url === '/api/tags') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ models: [{ name: 'smoke-model' }] }));
    }
    if (req.url === '/api/chat') {
      let raw = '';
      for await (const chunk of req) raw += chunk;
      const body = JSON.parse(raw);
      assert.equal(body.model, 'smoke-model');
      assert.equal(body.stream, false);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ model: body.model, message: { role: 'assistant', content: 'NanaCore local bridge test passed.' }, prompt_eval_count: 12, eval_count: 8 }));
    }
    res.writeHead(404); res.end();
  });

  await new Promise(resolve => fakeOllama.listen(13211, '127.0.0.1', resolve));
  const bridge = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
    env: { ...process.env, NANACORE_PORT: '13210', NANACORE_MODEL: 'smoke-model', OLLAMA_URL: 'http://127.0.0.1:13211' },
    stdio: 'ignore'
  });

  try {
    let ready = false;
    for (let i = 0; i < 40; i++) {
      try { const r = await fetch('http://127.0.0.1:13210/health'); if (r.ok) { ready = true; break; } } catch {}
      await new Promise(resolve => setTimeout(resolve, 150));
    }
    assert.ok(ready, 'local bridge did not become ready');

    const health = await (await fetch('http://127.0.0.1:13210/health', { headers: { Origin: 'https://nanakwame7225.github.io' } })).json();
    assert.equal(health.ok, true);
    assert.equal(health.selectedModel, 'smoke-model');

    const response = await fetch('http://127.0.0.1:13210/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://nanakwame7225.github.io' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Test local bridge' }], max_tokens: 100 })
    });
    const result = await response.json();
    assert.equal(response.status, 200);
    assert.equal(result.choices[0].message.content, 'NanaCore local bridge test passed.');
    assert.equal(response.headers.get('access-control-allow-origin'), 'https://nanakwame7225.github.io');

    const productionOrigin = await fetch('http://127.0.0.1:13210/health', {
      headers: { Origin: 'https://nanaai-workspace.pages.dev' }
    });
    assert.equal(productionOrigin.headers.get('access-control-allow-origin'), 'https://nanaai-workspace.pages.dev');

    const opaqueOrigin = await fetch('http://127.0.0.1:13210/health', {
      headers: { Origin: 'null' }
    });
    assert.equal(opaqueOrigin.headers.get('access-control-allow-origin'), null, 'opaque null origins must not be trusted');

    const hostileOrigin = await fetch('http://127.0.0.1:13210/health', {
      headers: { Origin: 'https://attacker.example' }
    });
    assert.equal(hostileOrigin.headers.get('access-control-allow-origin'), null, 'untrusted origins must not be granted CORS access');
    console.log('PASS: NanaCore health, model discovery, chat proxy, production CORS, and rejection of opaque/untrusted origins.');
  } finally {
    bridge.kill();
    fakeOllama.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
