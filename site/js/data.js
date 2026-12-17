// Content store: the article index, models manifest, full text (lazy), local drafts.
const store = { index: null, models: null, text: null, bySlug: {}, byTitle: {} };

const getJSON = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); };

// The writer's bible lives under private/, behind Cloudflare Access. If it loads, this
// visitor is the owner: they see every article and get the editing tools.
async function tryPrivate() {
  try {
    const r = await fetch('private/index.json', { credentials: 'include', redirect: 'manual', cache: 'no-store' });
    if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return null;
    return await r.json();
  } catch { return null; }
}
export async function boot() {
  const [pub, priv, models] = await Promise.all([getJSON('content/index.json'), tryPrivate(), getJSON('models/manifest.json')]);
  const idx = priv || pub;
  store.owner = !!priv; store.base = priv ? 'private' : 'content';
  store.index = idx.articles; store.built = idx.built; store.models = models;
  for (const a of store.index) {
    store.bySlug[a.slug] = a;
    for (const t of [a.title, ...(a.aliases || [])]) store.byTitle[t.toLowerCase()] ??= a.slug;
  }
  for (const d of drafts.list()) if (d.isNew && !store.bySlug[d.slug]) addLocal(d);
  return store;
}
function addLocal(d) {
  const a = { slug: d.slug, title: d.meta.title || d.slug, category: d.meta.category || 'Drafts', summary: d.meta.summary || '', links: [], backlinks: [], headings: [], local: true };
  store.index.push(a); store.bySlug[a.slug] = a;
}
export const S = store;
export const article = slug => store.bySlug[slug];
export const resolve = ref => store.bySlug[ref] ? ref : store.byTitle[ref.toLowerCase()] || null;
export const categories = () => {
  const order = ['The World', 'Chronicle', 'Faith', 'The Nephilim', 'Kingdom Navy', 'Kingdom Forces', 'Drafts'];
  const m = new Map(order.map(c => [c, []]));
  for (const a of store.index) { if (!m.has(a.category)) m.set(a.category, []); m.get(a.category).push(a); }
  return [...m].filter(([, l]) => l.length);
};
export const catSlug = c => c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const model = id => store.models.find(m => m.id === id);

const mdCache = new Map();
export async function source(slug) {
  const d = drafts.get(slug); if (d) return { text: d.text, draft: d };
  if (!mdCache.has(slug)) { const r = await fetch(`${store.base}/wiki/${slug}.md`, { credentials: 'include' }); if (!r.ok) throw new Error('missing'); mdCache.set(slug, await r.text()); }
  return { text: mdCache.get(slug) };
}
export async function original(slug) { if (!store.bySlug[slug] || store.bySlug[slug].local) return null; return fetch(`${store.base}/wiki/${slug}.md`, { credentials: 'include' }).then(r => r.text()); }

export async function fullText(onProgress) {
  if (store.text) return store.text;
  const r = await fetch(`${store.base}/search.json`, { credentials: 'include' }); const reader = r.body.getReader(); let got = 0; const chunks = [];
  for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; onProgress?.(got); }
  const text = new TextDecoder().decode(await new Blob(chunks).arrayBuffer());
  store.text = Object.fromEntries(JSON.parse(text).map(x => [x.slug, x.text]));
  return store.text;
}

export function parseFront(text) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(text); const meta = {};
  if (!m) return { meta, body: text };
  for (const line of m[1].split('\n')) { const i = line.indexOf(':'); if (i < 0) continue; const k = line.slice(0, i).trim(), v = line.slice(i + 1).trim(); try { meta[k] = JSON.parse(v); } catch { meta[k] = v; } }
  return { meta, body: text.slice(m[0].length) };
}

// Local drafts and history: kept in this browser only.
const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };
export const drafts = {
  get: slug => LS('ath:draft:' + slug),
  list: () => (LS('ath:drafts') || []).map(s => LS('ath:draft:' + s)).filter(Boolean),
  save(slug, text, isNew) {
    const meta = parseFront(text).meta;
    LS('ath:draft:' + slug, { slug, text, meta, isNew: !!isNew, saved: Date.now() });
    const l = new Set(LS('ath:drafts') || []); l.add(slug); LS('ath:drafts', [...l]);
    if (isNew && !store.bySlug[slug]) addLocal({ slug, meta });
    else if (store.bySlug[slug]) Object.assign(store.bySlug[slug], { title: meta.title || store.bySlug[slug].title, summary: meta.summary ?? store.bySlug[slug].summary });
  },
  drop(slug) { LS('ath:draft:' + slug, null); LS('ath:drafts', (LS('ath:drafts') || []).filter(s => s !== slug)); mdCache.delete(slug); },
};
export const recent = {
  list: () => LS('ath:recent') || [],
  add(slug) { const l = [slug, ...recent.list().filter(s => s !== slug)].slice(0, 8); LS('ath:recent', l); },
};

// Publishing: the owner's edits are committed to the site's GitHub repository, and the
// host rebuilds the site from it. Settings (including the token) stay in this browser.
export const publishCfg = {
  get: () => LS('ath:publish') || { owner: '', repo: '', branch: 'main', token: '' },
  set: v => LS('ath:publish', v),
};
export async function publish(slug, text) {
  const c = publishCfg.get();
  if (!c.owner || !c.repo || !c.token) throw new Error('Set up publishing first');
  const url = `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/site/content/wiki/${encodeURIComponent(slug)}.md`;
  const h = { Authorization: `Bearer ${c.token}`, Accept: 'application/vnd.github+json' };
  const cur = await fetch(`${url}?ref=${encodeURIComponent(c.branch)}`, { headers: h });
  const sha = cur.ok ? (await cur.json()).sha : undefined;
  const bytes = new TextEncoder().encode(text); let bin = ''; bytes.forEach(b => bin += String.fromCharCode(b));
  const r = await fetch(url, { method: 'PUT', headers: h, body: JSON.stringify({ message: `${sha ? 'Edit' : 'Add'} ${slug}`, content: btoa(bin), branch: c.branch, ...(sha ? { sha } : {}) }) });
  if (!r.ok) throw new Error(`GitHub said ${r.status}: ${(await r.json().catch(() => ({}))).message || ''}`);
  mdCache.set(slug, text);
  return r.json();
}
