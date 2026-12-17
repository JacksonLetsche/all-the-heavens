// Visits routes in headless Chrome, reports console errors, saves screenshots.
// Usage: node tools/shoot.mjs <outdir> <route>[@WxH] ...
import puppeteer from 'puppeteer';
const [out, ...routes] = process.argv.slice(2);
const b = await puppeteer.launch({ args: ['--no-sandbox', '--proxy-server=' + (process.env.HTTPS_PROXY || ''), '--proxy-bypass-list=localhost;127.0.0.1', '--ignore-certificate-errors', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage();
const errs = [];
p.on('console', m => { if (['error', 'warning'].includes(m.type())) errs.push(m.type() + ': ' + m.text()); });
p.on('pageerror', e => errs.push('pageerror: ' + e.message));
p.on('requestfailed', r => errs.push('failed: ' + r.url()));
for (const spec of routes) {
  const [r, size = '1440x900'] = spec.split('@'); const [w, h] = size.replace('full', '').split('x').map(Number);
  await p.setViewport({ width: w, height: h });
  await p.goto('http://localhost:8080/#' + r, { waitUntil: 'load', timeout: 60000 });
  await new Promise(res => setTimeout(res, 2500));
  await p.screenshot({ path: `${out}/${r || 'home'}-${w}.png`, fullPage: spec.includes('full') });
  console.log(r, w, errs.splice(0).join('\n   ') || 'ok');
}
await b.close();
