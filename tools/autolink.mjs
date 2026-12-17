// Adds [[slug|text]] wiki links to the first mention of every other article
// (by title or alias). Run once after seeding; safe to re-run.
// Usage: node tools/autolink.mjs site/content/wiki
import fs from 'node:fs';
import path from 'node:path';
import { parseDoc } from './lib.mjs';

const dir = process.argv[2];
const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
const docs = files.map(f => ({ slug: f.slice(0, -3), file: path.join(dir, f), ...parseDoc(fs.readFileSync(path.join(dir, f), 'utf8')) }));
const map = new Map();
for (const d of docs) {
  for (const a of [d.meta.title, ...(d.meta.aliases || [])]) if (a && a.length > 2 && !map.has(a)) map.set(a, d.slug);
}
const keys = [...map.keys()].sort((a, b) => b.length - a.length);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const re = new RegExp(`(?<![\\w\\-‑])(${keys.map(esc).join('|')})(?![\\w\\-‑])`, 'g');
let total = 0;
for (const d of docs) {
  const linked = new Set([d.slug]);
  for (const m of d.body.matchAll(/\[\[([^\]|]+)/g)) linked.add(m[1]);
  const out = d.body.split('\n').map(line => {
    if (/^#/.test(line)) return line;
    // leave existing links alone
    return line.split(/(\[\[[^\]]*\]\]|\[[^\]]*\]\([^)]*\))/).map((seg, i) => i % 2 ? seg : seg.replace(re, (t) => {
      const s = map.get(t); if (!s || linked.has(s)) return t;
      linked.add(s); total++; return `[[${s}|${t}]]`;
    })).join('');
  }).join('\n');
  fs.writeFileSync(d.file, d.head + out);
}
console.log('added', total, 'links across', docs.length, 'articles');
