// Builds content/index.json (article metadata, outline, link graph) and
// content/search.json (plain text for full-text search) from the Markdown files.
// Usage: node tools/build-index.mjs site/content
import fs from 'node:fs';
import path from 'node:path';
import { parseDoc } from './lib.mjs';

const root = process.argv[2];
const dir = path.join(process.argv[3] || root, 'wiki');
const only = process.argv[4]; // 'public' to leave private articles out
const arts = [], search = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort()) {
  const slug = f.slice(0, -3);
  const { meta, body } = parseDoc(fs.readFileSync(path.join(dir, f), 'utf8'));
  if (only === 'public' && meta.visibility === 'private') continue;
  const links = [...new Set([...body.matchAll(/\[\[([^\]|]+)/g)].map(m => m[1].trim()))];
  const headings = [...body.matchAll(/^(##|###) (.+)$/gm)].map(m => [m[1].length, m[2].replace(/[*_]/g, '')]);
  const text = body.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1').replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/^#+ /gm, '').replace(/[*_|>`#]/g, '').replace(/^\s*-\s+/gm, '').replace(/\s+/g, ' ').trim();
  arts.push({ slug, ...meta, source: undefined, links, headings, words: text.split(' ').length });
  search.push({ slug, text });
}
arts.sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9));
const bySlug = Object.fromEntries(arts.map(a => [a.slug, a]));
for (const a of arts) a.backlinks = arts.filter(b => b.links.includes(a.slug)).map(b => b.slug);
for (const a of arts) { a.links = a.links.filter(l => bySlug[l]); if (Array.isArray(a.children)) a.children = a.children.filter(c => bySlug[c]); }
fs.writeFileSync(path.join(root, 'index.json'), JSON.stringify({ built: new Date().toISOString().slice(0, 10), articles: arts }));
fs.writeFileSync(path.join(root, 'search.json'), '[\n' + search.map(s => JSON.stringify(s)).join(',\n') + '\n]');
console.log(arts.length, 'articles indexed');
