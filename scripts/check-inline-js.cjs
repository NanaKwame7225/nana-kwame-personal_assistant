const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const htmlPath = path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .map(match => ({ attrs: match[1], code: match[2].trim() }))
  .filter(script => script.code.length > 0);

if (!scripts.length) throw new Error('No inline JavaScript blocks were found in index.html.');
scripts.forEach((script, index) => {
  new vm.Script(script.code, { filename: 'index.html:inline-script-' + (index + 1) });
});
const externalScripts = ['automation-manager.js', 'extensions/manager.js', 'sw.js'];
externalScripts.forEach(relativePath => {
  const filePath = path.join(__dirname, '..', relativePath);
  if (!fs.existsSync(filePath)) throw new Error('Required JavaScript module is missing: ' + relativePath);
  new vm.Script(fs.readFileSync(filePath, 'utf8'), { filename: relativePath });
});
console.log('PASS: syntax checked ' + scripts.length + ' inline block(s) and ' + externalScripts.length + ' external JavaScript module(s).');
