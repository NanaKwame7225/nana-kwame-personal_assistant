const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const htmlPath = path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const scripts = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)]
  .map(match => ({ attrs: match[1], code: match[2].trim() }))
  .filter(script => script.code.length > 0);

if (!scripts.length) throw new Error('No inline JavaScript blocks were found in index.html.');
scripts.forEach((script, index) => {
  new vm.Script(script.code, { filename: 'index.html:inline-script-' + (index + 1) });
});
console.log('PASS: syntax checked ' + scripts.length + ' inline JavaScript block(s) in index.html.');
