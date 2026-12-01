const { chromium } = require('playwright');
const fs = require('node:fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ acceptDownloads: true });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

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

  await page.route('**/v1/integrations/datamind/chat', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, integration: 'datamind', result: { response: 'DataMind browser smoke test passed.' } })
  }));

  try {
    await page.goto('https://nanakwame7225.github.io/nana-kwame-personal_assistant/', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    const input = page.locator('#chat-input');
    await input.waitFor({ state: 'visible', timeout: 30000 });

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

    if (pageErrors.length) throw new Error('Browser JavaScript errors: ' + pageErrors.join(' | '));
    console.log('PASS: NanaAI page loaded without JavaScript errors.');
    console.log('PASS: task workflow rendered and downloaded a valid PDF-signature file.');
    console.log('PASS: @datamind routed to the DataMind integration.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
