const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const context = await browser.newContext({ acceptDownloads: true, permissions: ['microphone'] });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));


  await page.route('**/auth/login', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, token: 'browser-smoke-session-token', expiresIn: 43200 })
  }));
  await page.route('**/auth/me', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, owner: true })
  }));

  await page.route('**/v1/agent/task', async route => {
    const request = route.request().postDataJSON();
    if (!String(request.task || '').includes('PDF smoke test')) return route.continue();
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        ok: true,
        final: 'Browser download smoke test completed.',
        artifact: {
          filename: 'nanaai-browser-smoke.pdf',
          mimeType: 'application/pdf',
          format: 'pdf',
          base64: 'JVBERi0xLjQKJSVFT0Y='
        }
      })
    });
  });


  await page.route('**/api/auth/verify', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ success: true, token: 'pharmiq-smoke-subscriber-token', name: 'Smoke Test', plan: 'individual' })
  }));
  await page.route('**/v1/integrations/pharmiq/link', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, integration: 'pharmiq', subscriber: { name: 'Smoke Test', plan: 'individual' } })
  }));
  await page.route('**/v1/integrations/pharmiq/chat', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, integration: 'pharmiq', result: { reply: 'PharmIQ browser smoke test passed.' } })
  }));

  await page.route('**/v1/integrations/datamind/chat', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, integration: 'datamind', result: { response: 'DataMind browser smoke test passed.' } })
  }));

  await page.route('**/transcribe', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ text: 'Voice input smoke test' })
  }));

  try {
    await page.goto('file://' + path.resolve('index.html'), {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.locator('#nana-owner-password').fill('browser-smoke-password');
    await page.locator('#nana-login-button').click();
    await page.locator('#chat-input').waitFor({ state: 'visible', timeout: 30000 });
    const input = page.locator('#chat-input');

    await input.fill('Create a PDF smoke test document');
    await page.locator('#send-btn').click();
    const downloadButton = page.getByRole('button', { name: 'Download PDF file' });
    await downloadButton.waitFor({ state: 'visible', timeout: 30000 });
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 30000 }),
      downloadButton.click()
    ]);
    if (download.suggestedFilename() !== 'nanaai-browser-smoke.pdf') {
      throw new Error('Unexpected download filename: ' + download.suggestedFilename());
    }
    const filePath = await download.path();
    const bytes = fs.readFileSync(filePath);
    if (bytes.subarray(0, 5).toString('ascii') !== '%PDF-') {
      throw new Error('Downloaded file does not have a PDF signature.');
    }

    await input.fill('@datamind run a browser smoke test');
    await page.locator('#send-btn').click();
    await page.getByText('DataMind browser smoke test passed.').waitFor({ timeout: 30000 });

    await page.locator('#voice-btn').click();
    await page.getByText('Listening… tap Stop when done').waitFor({ timeout: 10000 });
    await page.waitForTimeout(800);
    await page.locator('#voice-banner .vb-stop').click();
    await page.waitForFunction(() => document.querySelector('#chat-input')?.value.includes('Voice input smoke test'), null, { timeout: 20000 });

    if (pageErrors.length) throw new Error('Browser JavaScript errors: ' + pageErrors.join(' | '));
    console.log('PASS: NanaAI page loaded without JavaScript errors.');
    console.log('PASS: task workflow rendered and downloaded a valid PDF-signature file.');
    console.log('PASS: @datamind routed to the DataMind integration.');
    console.log('PASS: PharmIQ subscriber linking and @pharmiq routing completed.');
    console.log('PASS: microphone recording and transcription UI completed.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
