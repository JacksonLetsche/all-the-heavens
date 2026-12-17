// Loads a production ship in the armory, drives its controls, saves screenshots.
// node tools/rigtest.mjs <outdir> <id> <step>... where step is "ch=value" for sliders,
// "tog:Label" to press a toggle, "wait:ms", or "shot:name".
import puppeteer from 'puppeteer';
const [out, id, ...steps] = process.argv.slice(2);
const b = await puppeteer.launch({ protocolTimeout: 600000, args: ['--no-sandbox', '--proxy-server=' + (process.env.HTTPS_PROXY || ''), '--proxy-bypass-list=localhost;127.0.0.1', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); const errs = [];
p.on('console', m => { if (['error', 'warning'].includes(m.type())) errs.push(m.type() + ': ' + m.text()); });
p.on('pageerror', e => errs.push('pageerror: ' + e.message));
await p.setViewport({ width: 1440, height: 900 });
const t0 = Date.now();
await p.goto('http://localhost:8080/#armory-' + id, { waitUntil: 'load', timeout: 120000 });
await p.waitForFunction(() => !document.querySelector('#vl') || /could not/.test(document.querySelector('#vl').textContent), { timeout: 300000 });
console.log('loaded in', Date.now() - t0, 'ms', await p.$eval('#st', e => e.innerText.replace(/\n/g, ' ')).catch(() => ''), await p.$eval('#vl', e => e.textContent).catch(() => ''));
await p.evaluate(() => { const b = document.querySelector('#rot'); if (b) b.click(); });
for (const s of steps) {
  if (s.startsWith('wait:')) await new Promise(r => setTimeout(r, +s.slice(5)));
  else if (s.startsWith('shot:')) { await p.screenshot({ path: `${out}/${id}-${s.slice(5)}.png` }); console.log('shot', s.slice(5)); }
  else if (s.startsWith('tog:')) await p.evaluate(l => { [...document.querySelectorAll('#ctl button')].find(b => b.textContent.trim().startsWith(l))?.click(); }, s.slice(4));
  else if (s.startsWith('cam:')) await p.evaluate(d => { const c = document.querySelector('#stage canvas'); }, s);
  else { const [ch, val] = s.split('='); await p.evaluate((ch, val) => { const lab = [...document.querySelectorAll('#ctl .ctl-s label')].find(l => l.textContent.trim().toLowerCase().startsWith(ch)); const inp = document.getElementById(lab.htmlFor); inp.value = val; inp.dispatchEvent(new Event('input', { bubbles: true })); }, ch, val); }
}
console.log(errs.join('\n') || 'no errors');
await b.close();
