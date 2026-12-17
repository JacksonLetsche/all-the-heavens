// Renders armory thumbnails (models/thumbs/<id>.jpg) with the site's own viewer.
// Needs the preview server running: node tools/serve.mjs site 8080
import puppeteer from 'puppeteer';
import fs from 'node:fs';
const ids = JSON.parse(fs.readFileSync('site/models/manifest.json')).map(m => m.id);
fs.mkdirSync('site/models/thumbs', { recursive: true });
const b = await puppeteer.launch({ args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--proxy-server=' + (process.env.HTTPS_PROXY || ''), '--proxy-bypass-list=localhost', '--ignore-certificate-errors'] });
const p = await b.newPage();
await p.setViewport({ width: 1300, height: 864 });
for (const id of ids) {
  await p.goto('http://localhost:8080/#armory-' + id, { waitUntil: 'load' });
  await p.addStyleTag({ content: '.pins,.vhud,.armory aside{display:none!important}.armory{grid-template-columns:1fr!important}' });
  await new Promise(r => setTimeout(r, 3500));
  const el = await p.$('#stage');
  await el.screenshot({ path: `site/models/thumbs/${id}.jpg`, type: 'jpeg', quality: 82 });
  console.log(id);
}
await b.close();
