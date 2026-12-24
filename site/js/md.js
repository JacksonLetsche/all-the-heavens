// Markdown rendering with wiki links: [[slug]], [[Title]] and [[slug|text]].
import { marked } from '../vendor/marked.esm.js';
import { resolve, article, S } from './data.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export { esc };
export const slugify = s => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

marked.use({
  gfm: true,
  extensions: [{
    name: 'wikilink', level: 'inline',
    start: src => src.indexOf('[['),
    tokenizer(src) { const m = /^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/.exec(src); if (m) return { type: 'wikilink', raw: m[0], ref: m[1].trim(), text: (m[2] || m[1]).trim() }; },
    renderer(t) {
      const er = /^era-([ivx]+)$/i.exec(t.ref.trim());
      if (er) return `<a class="wl" href="#wiki-history/era-${er[1].toLowerCase()}" data-peek="history">${esc(t.text)}</a>`;
      const slug = resolve(t.ref);
      if (slug) return `<a class="wl" href="#wiki-${slug}" data-peek="${slug}">${esc(t.text)}</a>`;
      if (!S.owner) return esc(t.text); // links to bible-only pages read as plain text for fans
      return `<a class="wl red" href="#new-${slugify(t.ref)}" title="No article yet: create it">${esc(t.text)}</a>`;
    },
  }],
  renderer: {
    heading({ tokens, depth }) {
      let text = this.parser.parseInline(tokens);
      const id = slugify(text.replace(/<[^>]+>/g, ''));
      // Numbered section titles ("IV. Armor Systems", "3. Kestrel") get the number set apart.
      const n = /^((?:[IVXL]+|\d{1,2}|[A-H]))\.\s+/.exec(text);
      if (n && depth <= 3) text = `<span class="num">${n[1]}.</span><span class="tt">${text.slice(n[0].length)}</span>`;
      return `<h${depth} id="h-${id}">${text}</h${depth}>`;
    },
    image({ href, text }) {
      // Renders: a small file for the page, the full one on click.
      const small = /^assets\/renders\/.+\.jpg$/.test(href) ? href.replace(/\.jpg$/, '-900.jpg') : href;
      return `<figure class="fig"><a href="${esc(href)}" data-zoom><img src="${esc(small)}" alt="${esc(text)}" loading="lazy" decoding="async"></a><figcaption>${esc(text)}</figcaption></figure>`;
    },
    paragraph({ tokens }) {
      if (tokens.every(k => k.type === 'image' || (k.type === 'text' && !k.raw.trim()) || k.type === 'br')) {
        const n = tokens.filter(k => k.type === 'image').length;
        return `<div class="figs n${Math.min(n, 3)}">${this.parser.parseInline(tokens.filter(k => k.type === 'image'))}</div>\n`;
      }
      const t = this.parser.parseInline(tokens);
      const ev = /^::events\s+(.+)$/.exec(t.trim());
      if (ev) return `<div class="era-events" data-era="${ev[1]}"></div>\n`;
      // "**Label:** text" paragraphs read as labelled rows, not as loose bold text.
      const m = /^<strong>([\s\S]*?)<\/strong>(\s*:?)\s/.exec(t); const lab = m ? m[1].replace(/<[^>]+>/g, '') : ''; const kv = !!m && lab.length > 0 && lab.length <= 70 && (/[:.]$/.test(lab) || m[2].includes(':'));
      return kv ? `<p class="kv">${t}</p>\n` : `<p>${t}</p>\n`;
    },
    table(t) { return `<div class="tw">${marked.Renderer.prototype.table.call(this, t)}</div>`; },
    html({ text }) { return esc(text); }, // content is text, never markup
  },
});
export const render = md => marked.parse(md.replace(/(^|[^~])~(?!~)/g, '$1\\~'));
