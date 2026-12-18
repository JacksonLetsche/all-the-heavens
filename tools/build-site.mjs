// Builds the deployable site into dist/:
//   dist/                 public site (public articles only)
//   dist/private/         the writer's bible: every article plus a full index.
//                         Protect /private/* with Cloudflare Access.
// Usage: node tools/build-site.mjs   (Cloudflare Pages build command; output dir: dist)
// The bible is left out unless INCLUDE_PRIVATE=1 is set. Only set it once /private/* is behind Cloudflare Access.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parseDoc } from './lib.mjs';

const src = 'site', out = 'dist';
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(src, out, { recursive: true, filter: p => !p.startsWith(path.join(src, 'content')) });
const wiki = path.join(src, 'content', 'wiki');
const pub = path.join(out, 'content', 'wiki'), priv = path.join(out, 'private', 'wiki');
fs.mkdirSync(pub, { recursive: true }); fs.mkdirSync(priv, { recursive: true });
let n = 0, p = 0;
const files = fs.readdirSync(wiki).filter(f => f.endsWith('.md'));
const hidden = files.filter(f => parseDoc(fs.readFileSync(path.join(wiki, f), 'utf8')).meta.visibility === 'private').map(f => f.slice(0, -3));
// Public copies never name a private article, not even in front matter.
const scrub = t => hidden.reduce((s, h) => s.replace(new RegExp(`"${h}",?`, 'g'), ''), t).replace(/,\]/g, ']');
for (const f of files) {
  const text = fs.readFileSync(path.join(wiki, f), 'utf8');
  fs.writeFileSync(path.join(priv, f), text);
  if (!hidden.includes(f.slice(0, -3))) { fs.writeFileSync(path.join(pub, f), scrub(text)); p++; }
  n++;
}
const node = process.execPath;
const withPrivate = process.env.INCLUDE_PRIVATE === '1';
execFileSync(node, ['tools/build-index.mjs', path.join(out, 'content'), path.join(out, 'content'), 'public'], { stdio: 'inherit' });
if (withPrivate) execFileSync(node, ['tools/build-index.mjs', path.join(out, 'private'), path.join(out, 'private')], { stdio: 'inherit' });
else {
  fs.rmSync(path.join(out, 'private'), { recursive: true, force: true });
  const home = path.join(out, 'index.html');
  fs.writeFileSync(home, fs.readFileSync(home, 'utf8').replace(/<a href="private\/" id="bible">[^<]*<\/a>/, ''));
}
// Landing page for the bible: Access signs you in, then this sends you back into the site.
if (withPrivate) fs.writeFileSync(path.join(out, 'private', 'index.html'), '<!DOCTYPE html><meta charset="utf-8"><title>Writer’s bible</title><meta http-equiv="refresh" content="0; url=../#wiki"><a href="../#wiki">Open the wiki</a>');
// Cloudflare Pages: no caching of the bible at the edge.
fs.writeFileSync(path.join(out, '_headers'), '/private/*\n  Cache-Control: private, no-store\n');
console.log(`built ${out}: ${p} public of ${n} articles; writer's bible ${withPrivate ? 'included under /private/' : 'left out'}`);
