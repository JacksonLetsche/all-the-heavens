// All The Heavens: the shell, the router and every view. Routes are plain hash names:
// #home, #wiki, #wiki-<slug>, #edit-<slug>, #new-<slug>, #cat-<category>, #chronicle,
// #armory, #armory-<model>, #brand.
import { boot, S, article, categories, catSlug, model, source, original, parseFront, drafts, recent, fullText, publish, publishCfg } from './data.js';
import { render, esc, slugify } from './md.js';
import { Viewer, LIGHTS } from './viewer.js';
import { Rig, FX } from './rig.js';

const $ = (s, el = document) => el.querySelector(s);
const view = $('#view');
let active = []; // viewers to dispose on navigation
const keep = v => (active.push(v), v);
const cleanup = () => { active.forEach(v => v.dispose()); active = []; };

const ERAS = [
  ['era-i', 'Era I', 'Paraspace, Unification, and the Kingdom', 3318, 5702],
  ['era-ii', 'Era II', 'First Contact and the Stretch Burns', 5702, 5720],
  ['era-iii', 'Era III', 'Learning to Bleed', 5720, 6798],
  ['era-iv', 'Era IV', 'Astrea Vulcanus and the Piston Campaign', 6798, 9354],
  ['era-v', 'Era V', 'Pendulum', 9354, 11000],
  ['era-vi', 'Era VI', 'Encirclement', 11000, 11892],
  ['era-vii', 'Era VII', 'The Final Crusade', 11900, 12000],
  ['era-viii', 'Era VIII', 'Eschaton', 12000, 12001],
];
const KEYDATES = [[3318, 'Paraspace discovered'], [5702, 'First Nephilim contact'], [5714, 'First strike; the Crusade declared'], [5725, 'Loss of the outer planets'], [6798, 'Assault on Astrea Vulcanus'], [7400, 'Return of the Six'], [9354, 'The Bones kill Blackbird', 1], [10987, 'Bashan discovered'], [12000, 'The Final Battle'], [12001, 'Time ends']];
const KEY = new Set([5714, 9354, 12000]);
const span = (a, b, lo = 3318, hi = 12001) => `left:${((a - lo) / (hi - lo) * 100).toFixed(2)}%;width:${Math.max(0.6, (b - a) / (hi - lo) * 100).toFixed(2)}%`;
const eraHref = s => `#wiki-history/${s}`;
const eraRows = () => ERAS.map(([s, n, t, a, b]) => `<a class="era" href="${eraHref(s)}"><span class="nm">${n}<small>${t}</small></span><span class="track"><span class="fill" style="${span(a, b)}"></span></span><span class="yr">${a}–${b}</span></a>`).join('');
const card = a => `<a class="card" href="#wiki-${a.slug}" data-peek="${a.slug}"><span class="k">${esc(a.category)}</span><h3>${esc(a.title)}</h3><p>${esc(a.summary || '')}</p></a>`;
const thumb = m => `models/thumbs/${m.id}.jpg`;

// ---------------- Views ----------------
const views = {
  home() {
    const feat = ['nephilim', 'armorbearers', 'diaconate', 'crown-air-wing', 'king-beyond-the-stars', 'paraspace'].map(article).filter(Boolean);
    const R = 'assets/renders/';
    const pic = (n, alt) => `<img src="${R}home-${n}-1600.webp" srcset="${R}home-${n}-900.webp 900w, ${R}home-${n}-1600.webp 1600w" sizes="(max-width: 860px) 150vw, 68vw" alt="${alt}" decoding="async">`;
    const links = l => `<p class="go">${l.filter(([h]) => !/^#wiki-/.test(h) || article(h.slice(6).split('/')[0])).map(([h, x]) => `<a href="${h}">${x}</a>`).join('')}</p>`;
    // The home page is the war itself: scrolling moves the year from 3318 A.P. to the end of time.
    const CH = [
      { id: 'kingdom', y: [3318, 5702], h: 'All the heavens and all the earth',
        p: 'Humanity reached the stars through Paraspace in the Annum 3318, colonized the galaxy, and fought the Great Unification Wars over what it believed. One Kingdom came out of them, and it went looking for anyone who had not yet heard the Word.',
        img: pic('michael', 'Michael-class dreadnought'), cap: ['#wiki-michael-class', 'Michael-class dreadnought'],
        go: [['#wiki-kingdom-of-the-crown', 'The Kingdom of the Crown'], ['#wiki-paraspace', 'Paraspace'], ['#wiki-king-beyond-the-stars', 'The King Beyond the Stars']] },
      { id: 'contact', y: [5702, 5720], h: 'They had no intention of converting',
        p: 'The search found a race of giants: Nephilim who had left Earth before the Flood. Humanity rejoiced and sent missionaries. The Nephilim answered with a score of attacks on colonized worlds, and humanity chose a crusade.',
        img: pic('talon', 'Talon, the Nephilim superiority fighter'), cap: ['#armory-talon', 'Talon, Nephilim superiority fighter'],
        go: [['#wiki-nephilim', 'The Nephilim'], ['#wiki-armorbearers', 'The Accuser’s Armorbearers'], ['#wiki-nephilim-fighters', 'Nephilim fighters']] },
      { id: 'bleed', y: [5720, 9354], h: 'Learning to bleed',
        p: 'The Kingdom lost the outer planets while it built the ships and the foundries to fight back. The Nephilim took heavy losses and took territory anyway. For thirty-six centuries neither side could break the other.',
        img: pic('crusader', 'Crusader-class light escort'), cap: ['#wiki-crusader-class', 'Crusader-class light escort'],
        go: [['#wiki-history/era-iii', 'Era III'], ['#wiki-history/era-iv', 'Era IV'], ['#cat-kingdom-navy', 'The Kingdom Navy']] },
      { id: 'bones', y: [9354, 11900], h: 'The stalemate breaks',
        p: 'In 9354 the Bones, the Kingdom’s most elite starfighter squadron, dealt the Nephilim a blow they never recovered from. The long advantage that followed ended at the gates of the Nephilim homeworld.',
        img: pic('bones', 'A Rapier in the Bones livery on afterburner'), cap: ['#armory-rapier', 'Rapier in the Bones livery'],
        go: [['#wiki-crown-air-wing', 'The Crown Air Wing and the Bones'], ['#wiki-fighter-force', 'Humanity’s fighter force'], ['#armory', 'The armory']] },
      { id: 'end', y: [11900, 12001], h: 'And then the end will come',
        p: 'It took centuries to encircle the fortress system and break it. All mankind returned to their homes. The Crown Prince returned in his Father’s glory, and time ended.',
        img: '', cap: null,
        go: [['#wiki-history/era-vii', 'The Final Crusade'], ['#wiki-eschatology', 'Eschatology'], ['#chronicle', 'The full chronicle']] },
    ];
    const LO = 3318, HI = 12001, at = y => ((y - LO) / (HI - LO) * 100).toFixed(2);
    view.innerHTML = `
      <div class="hm" id="hm">
        <div class="hm-sky" aria-hidden="true"><i id="sk0"></i><i id="sk1"></i></div>
        <div class="hm-tide" aria-hidden="true"></div>
        <section class="hm-open">
          <div class="in">
            <h1>All the Heavens</h1>
            <p class="lede">The world of <i>The Final Crusade</i>: humanity’s six-thousand-year war against the Nephilim, from the first jump through Paraspace to the Day of the Crown.</p>
            <blockquote>“Hold the course; we are already home.”<cite>Last words of the Radiance-class <i>Dead Ahead</i>, c. 5718</cite></blockquote>
            <div class="cta"><a class="btn red" href="#wiki">Enter the wiki</a><a class="btn" href="#armory">Open the armory</a><a class="btn" href="#chronicle">Read the chronicle</a></div>
          </div>
          <a class="hm-down ui" href="#" id="hmdown">Scroll to walk the war, year by year</a>
        </section>
        ${CH.map(c => `<section class="hm-ch ${c.id}" data-y0="${c.y[0]}" data-y1="${c.y[1]}"><div class="stick">
          ${c.img ? `<figure class="art">${c.img}${c.cap ? `<figcaption class="ui"><a href="${c.cap[0]}">${c.cap[1]}</a></figcaption>` : ''}</figure>` : '<div class="dawn" aria-hidden="true"></div>'}
          <div class="txt"><h2>${c.h}</h2><p>${c.p}</p>${links(c.go)}</div>
        </div></section>`).join('')}
        <div class="hm-hud ui" id="hud" aria-hidden="true"><b id="hy">3318</b><span>A.P.</span><em id="hk">Paraspace discovered</em></div>
        <nav class="hm-rail ui" id="rail" aria-label="The eight eras, to scale">
          ${ERAS.map(([s, n, tt, a0, b0]) => `<a href="${eraHref(s)}" style="top:${at(a0)}%;height:${Math.max(1.2, at(b0) - at(a0))}%" title="${n}: ${esc(tt)}, ${a0}–${b0}"><span>${n.replace('Era ', '')}</span></a>`).join('')}
          <i id="rm"></i>
        </nav>
      </div>
      <section class="band vellum"><div class="wrap">
        <div class="sec-head"><div><h2>The war in eight eras</h2><p>From 3318 A.P. to the end of time. Each bar is drawn to scale.</p></div><a class="btn sm" href="#chronicle">Full chronicle</a></div>
        <div class="eras">${eraRows()}</div>
      </div></section>
      <section class="band" style="background:var(--hull);border-block:1px solid var(--steel)"><div class="wrap">
        <div class="sec-head"><div><h2>The armory</h2><p>Turn, fly and inspect the fighters of both navies.</p></div><a class="btn sm" href="#armory">Open the armory</a></div>
        <div class="grid two">${S.models.map(m => `<a class="card" href="#armory-${m.id}"><span class="thumb" style="background-image:url(${thumb(m)})"></span><span class="k">${esc(m.faction)} · ${esc(m.scale)}</span><h3>${esc(m.title)}</h3><p>${esc(m.blurb)}</p></a>`).join('')}</div>
      </div></section>
      <section class="band"><div class="wrap">
        <div class="sec-head"><div><h2>The war map</h2><p>The Kingdom of the Crown and the Renowned, with the war’s key systems. Pick an era to see its operations and the front.</p></div><a class="btn sm" href="#wiki-the-reaches">Reaches and territories</a></div>
        <iframe class="embed map" src="embeds/war-map.html" title="The Final Crusade war map" loading="lazy"></iframe>
      </div></section>
      <section class="band vellum"><div class="wrap">
        <div class="sec-head"><div><h2>Begin here</h2><p>${S.index.length} articles on the Kingdom, the Nephilim and the war between them.</p></div><a class="btn sm" href="#wiki">Browse the wiki</a></div>
        <div class="grid">${feat.map(card).join('')}</div>
      </div></section>`;

    const hm = $('#hm'), hy = $('#hy'), hk = $('#hk'), hud = $('#hud'), rail = $('#rail'), rm = $('#rm'), tide = hm.querySelector('.hm-tide');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dates = KEYDATES.filter(k => !k[2]);
    // Everything that moves is a transform or an opacity on its own layer, so scrolling never repaints.
    const chs = [...hm.querySelectorAll('.hm-ch')].map(el => ({ el, id: el.classList[1], y0: +el.dataset.y0, y1: +el.dataset.y1, img: el.querySelector('.art img'), txt: el.querySelector('.txt'), dawn: el.querySelector('.dawn'), top: 0, h: 0, live: false }));
    // Sky: two star tiles painted once, drifting at different rates.
    const sk = [$('#sk0'), $('#sk1')]; let vh = innerHeight, vw = innerWidth, small = false;
    const sow = () => {
      let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      sk.forEach((el, i) => {
        const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1), tw = 900, th = 900; c.width = tw * d; c.height = th * d; const g = c.getContext('2d');
        for (let k = 0; k < (i ? 70 : 150); k++) { const w = rnd(); g.globalAlpha = (i ? .55 : .3) + rnd() * .4; g.fillStyle = w > .9 ? '#c9aa5e' : '#e9e4d6'; g.beginPath(); g.arc(rnd() * c.width, rnd() * c.height, (i ? .7 + rnd() * .9 : .4 + rnd() * .6) * d, 0, 6.283); g.fill(); }
        el.style.backgroundImage = `url(${c.toDataURL('image/png')})`;
      });
    };
    const measure = () => { vh = innerHeight; vw = innerWidth; small = vw <= 860; const base = hm.getBoundingClientRect().top + scrollY; for (const c of chs) { c.top = c.el.offsetTop + base; c.h = c.el.offsetHeight; } hm._end = base + hm.offsetHeight; };
    const cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
    const art = {
      kingdom: (c, p) => `translate3d(${((1 - p) * 14 * vw / 100).toFixed(1)}px, -50%, 0) scale(${(1.14 - p * .14).toFixed(4)})`,
      bleed: (c, p) => `translate3d(${((p - .5) * -14 * vw / 100).toFixed(1)}px, calc(-50% + ${((.5 - p) * 26 * vh / 100).toFixed(1)}px), 0) scale(${(.94 + p * .14).toFixed(4)})`,
      contact: (c, p, e) => `translate3d(${((1 - cl(p * 1.5 + e * .25)) * 30 * vw / 100).toFixed(1)}px, 0, 0) scale(${(1.1 - p * .1).toFixed(4)})`,
      bones: (c, p) => `translate3d(${(p * -13).toFixed(2)}%, 0, 0)`,
    };
    let raf = 0, lastY = -1, lastNx = -1, hudOn = null;
    const frame = () => {
      raf = 0; const sc = scrollY;
      if (sc > hm._end + vh) return; // below the war: nothing to move
      let year = LO, on = false;
      for (const c of chs) {
        const rt = c.top - sc, near = rt < vh * 1.2 && rt + c.h > -vh * .2;
        if (rt <= vh * .5) { const p = cl(-rt / Math.max(1, c.h - vh)); year = c.y0 + (c.y1 - c.y0) * p; on = rt + c.h > vh * .4; }
        if (!near) { if (c.live) { c.live = false; c.el.classList.remove('live'); } continue; }
        if (!c.live) { c.live = true; c.el.classList.add('live'); }
        if (still) continue;
        const p = cl(-rt / Math.max(1, c.h - vh)), e = cl((vh - rt) / vh);
        c.txt.style.opacity = cl(e * 1.6 - .3).toFixed(3); c.txt.style.transform = `translate3d(0, ${((1 - e) * 40).toFixed(1)}px, 0)`;
        if (c.img && !(small && c.id !== 'bones')) { c.img.style.transform = art[c.id](c, p, e); if (c.id === 'contact') c.img.style.opacity = cl(p * 2.2 + e * .5 - .2).toFixed(3); }
        if (c.dawn) { c.dawn.style.opacity = cl(p * 1.15).toFixed(3); c.dawn.style.transform = `scale(${(.45 + p * 1.25).toFixed(3)})`; c.el.classList.toggle('lit', p > .72); }
      }
      const y = Math.round(year);
      if (y !== lastY) { lastY = y; hy.textContent = y; const k = [...dates].reverse().find(d => d[0] <= y)?.[1] || ''; if (hk.textContent !== k) hk.textContent = k; rm.style.transform = `translate3d(0, ${(+at(y) / 100 * rail.offsetHeight).toFixed(1)}px, 0)`; }
      const nx = +(y < 5702 ? 0 : y < 5720 ? (y - 5702) / 18 * .7 : y < 9354 ? .7 + (y - 5720) / 3634 * .3 : y < 11900 ? 1 - (y - 9354) / 2546 * .75 : Math.max(0, .25 - (y - 11900) / 101 * .25)).toFixed(2);
      if (nx !== lastNx) { lastNx = nx; tide.style.opacity = nx; }
      const show = on && y < 11985; if (show !== hudOn) { hudOn = show; hud.classList.toggle('on', show); rail.classList.toggle('on', show); }
      if (!still) { sk[0].style.transform = `translate3d(0, ${(-(sc * .05) % 900).toFixed(1)}px, 0)`; sk[1].style.transform = `translate3d(0, ${(-(sc * .12) % 900).toFixed(1)}px, 0)`; }
    };
    const tick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const resize = () => { measure(); tick(); };
    sow(); measure(); frame();
    // Images arriving can shift the layout once; measure again when they settle.
    addEventListener('load', resize, { once: true }); setTimeout(resize, 600);
    addEventListener('scroll', tick, { passive: true }); addEventListener('resize', resize);
    active.push({ dispose: () => { removeEventListener('scroll', tick); removeEventListener('resize', resize); cancelAnimationFrame(raf); } });
    const still0 = still;
    $('#hmdown').onclick = e => { e.preventDefault(); chs[0].el.scrollIntoView({ behavior: still0 ? 'auto' : 'smooth' }); };
  },

  wiki() {
    const rec = recent.list().map(article).filter(Boolean);
    const az = [...S.index].sort((a, b) => a.title.localeCompare(b.title));
    const letters = [...new Set(az.map(a => a.title.replace(/^(The |\*)/, '')[0].toUpperCase()))];
    view.innerHTML = `
      <section class="wiki-top band"><div class="wrap">
        <h1>The wiki</h1>
        <p class="lede">The encyclopedia of the Kingdom, the Nephilim and the Final Crusade. ${S.index.length} articles across ${categories().length} categories.</p>
        <form class="portal-search" id="ps"><input id="psq" type="search" placeholder="Search Michaels, Armorbearers, Paraspace…" aria-label="Search the wiki" autocomplete="off"><button class="btn red">Search</button></form>
        <div class="row ui" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
          <a class="chip" href="#" id="rnd">Random article</a>${S.owner ? '<a class="chip" href="#new-article">New article</a>' : ''}<a class="chip" href="#chronicle">Chronicle</a>
          ${drafts.list().length ? `<a class="chip" href="#cat-drafts">Your drafts (${drafts.list().length})</a>` : ''}
        </div>
      </div></section>
      <section class="band"><div class="wrap">
        ${rec.length ? `<h2>Recently read</h2><div class="grid" style="margin-bottom:48px">${rec.slice(0, 4).map(card).join('')}</div>` : ''}
        <div class="cats">${categories().map(([c, l]) => `<div class="cat"><h3><a href="#cat-${catSlug(c)}">${esc(c)}</a><small>${l.length}</small></h3><ul>${l.slice(0, 9).map(a => `<li><a href="#wiki-${a.slug}" data-peek="${a.slug}">${esc(a.title)}</a></li>`).join('')}${l.length > 9 ? `<li><a class="muted" href="#cat-${catSlug(c)}">All ${l.length} →</a></li>` : ''}</ul></div>`).join('')}</div>
      </div></section>
      <section class="band" style="border-top:1px solid var(--steel)"><div class="wrap">
        <h2>A to Z</h2><div class="az ui">${letters.map(L => `<a class="chip" href="#az-${L}">${L}</a>`).join('')}</div>
        <div class="cats" style="margin-top:24px">${letters.map(L => `<div class="cat" id="az-${L}"><h3>${L}</h3><ul>${az.filter(a => a.title.replace(/^(The |\*)/, '')[0].toUpperCase() === L).map(a => `<li><a href="#wiki-${a.slug}" data-peek="${a.slug}">${esc(a.title)}</a></li>`).join('')}</ul></div>`).join('')}</div>
      </div></section>`;
    $('#ps').onsubmit = e => { e.preventDefault(); openSearch($('#psq').value); };
    $('#rnd').onclick = e => { e.preventDefault(); location.hash = 'wiki-' + S.index[Math.floor(Math.random() * S.index.length)].slug; };
    view.querySelectorAll('.az a').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.getAttribute('href').slice(1))?.scrollIntoView({ behavior: 'smooth' }); });
  },

  async article(slug) {
    const a = article(slug);
    if (!a) return views.missing(slug);
    let src; try { src = await source(slug); } catch { return views.missing(slug); }
    recent.add(slug);
    const { meta, body } = parseFront(src.text);
    const title = meta.title || a.title;
    const html = render(body);
    const cat = meta.category || a.category;
    const sibs = S.index.filter(x => x.category === cat);
    const i = sibs.findIndex(x => x.slug === slug), prev = sibs[i - 1], next = sibs[i + 1];
    const info = meta.infobox || {};
    const m = meta.model && model(meta.model);
    const kids = (meta.children || []).map(article).filter(Boolean);
    const back = (a.backlinks || []).map(article).filter(Boolean);
    const words = body.split(/\s+/).length;
    setFaction(cat === 'The Nephilim' || meta.faction === 'nephilim' ? 'nephilim' : null);
    view.innerHTML = `
      <section class="wiki-top"><div class="wrap" style="padding-block:28px 26px">
        <nav class="crumbs"><a href="#wiki">Wiki</a><span>›</span><a href="#cat-${catSlug(cat)}">${esc(cat)}</a>${meta.era ? `<span>›</span><a href="${eraHref(ERAS.find(e => e[1] === meta.era)?.[0])}">${esc(meta.era)}</a>` : ''}</nav>
        <h1>${esc(title)}</h1>
        ${meta.summary ? `<p class="lede" style="max-width:52em;margin:0">${esc(meta.summary)}</p>` : ''}
        <div class="meta-row"><span>${Math.max(1, Math.round(words / 230))} min read</span><span>${(a.backlinks || []).length} articles link here</span>${meta.visibility === 'private' ? '<span class="chip">Writer’s bible</span>' : ''}${S.owner ? `<a class="btn sm" href="#edit-${slug}">Edit</a>` : ''}</div>
      </div></section>
      ${meta.embed ? `<section class="embed-band"><div class="wrap"><iframe class="embed" src="${esc(meta.embed)}" title="${esc(meta.embedTitle || title)}" loading="lazy"></iframe>${meta.embedNote ? `<p class="caption ui">${esc(meta.embedNote)}</p>` : ''}</div></section>` : ''}
      <div class="wrap article">
        <nav class="toc" id="toc"></nav>
        <article class="prose" id="prose">
          ${src.draft ? `<div class="draftbar">You are reading your local draft, saved ${new Date(src.draft.saved).toLocaleString()}.<a class="btn sm" href="#edit-${slug}">Keep editing</a><button class="btn sm ghost" id="dropdraft">Discard draft</button></div>` : ''}
          ${html}
          ${kids.length ? `<h2 id="h-events">Events of this era</h2><div class="events">${kids.map(k => `<a class="ev" href="#wiki-${k.slug}" data-peek="${k.slug}"><span class="d">${esc(k.infobox?.Date || '')}</span><span><b>${esc(k.title)}</b><p>${esc(k.summary || '')}</p></span></a>`).join('')}</div>` : ''}
          ${m?.plan || meta.plan ? `<h2 id="h-armament">Armament plan</h2><div class="gp" data-plan="${esc(m?.plan || meta.plan)}"></div>` : ''}
          <p class="note" style="margin-top:36px">Source: ${esc(meta.source || 'Local article')}. © J.C. Letsche and Letsche Studios.</p>
          <nav class="pager">${prev ? `<a href="#wiki-${prev.slug}">Previous<b>${esc(prev.title)}</b></a>` : '<span></span>'}${next ? `<a href="#wiki-${next.slug}">Next<b>${esc(next.title)}</b></a>` : ''}</nav>
        </article>
        <aside class="side">
          ${m || meta.image || Object.keys(info).length ? `<div class="infobox">${m ? `<div class="mv" id="mv"><a class="btn sm" href="#armory-${m.id}">Open in armory</a></div>` : meta.image ? `<a class="ibimg" href="${esc(meta.image)}" data-zoom><img src="${esc(meta.image.replace(/\.jpg$/, '-900.jpg'))}" alt="${esc(meta.imageAlt || title)}"></a>` : ''}<h3>${esc(title)}</h3><dl>${Object.entries(info).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}<dt>Category</dt><dd><a href="#cat-${catSlug(cat)}">${esc(cat)}</a></dd></dl></div>` : ''}
          ${back.length ? `<div class="panel"><b>Linked from</b><ul>${back.slice(0, 12).map(b => `<li><a href="#wiki-${b.slug}" data-peek="${b.slug}">${esc(b.title)}</a></li>`).join('')}${back.length > 12 ? `<li class="muted">and ${back.length - 12} more</li>` : ''}</ul></div>` : ''}
        </aside>
      </div>`;
    mountPlans();
    // outline
    // Contents: sections, plus their named items when that stays short enough to scan.
    view.querySelectorAll('#prose .era-events').forEach(box => {
      const evs = S.index.filter(x => (x.era || x.infobox?.Era) === box.dataset.era && x.slug !== slug && !/^era-/.test(x.slug));
      if (!evs.length) { const h = box.previousElementSibling; if (h?.tagName === 'H3') h.remove(); box.remove(); return; }
      box.innerHTML = evs.map(k => `<a class="ev${k.infobox?.Date ? '' : ' nod'}" href="#wiki-${k.slug}" data-peek="${k.slug}">${k.infobox?.Date ? `<span class="d">${esc(k.infobox.Date)}</span>` : ''}<span><b>${esc(k.title)}</b><p>${esc(k.summary || '')}</p></span></a>`).join('');
    });
    view.querySelectorAll('#prose h2').forEach(h => { const e = /^h-(era-[ivx]+)-/.exec(h.id); if (e) h.dataset.anchor = e[1]; });
    nestSections($('#prose'));
    let hs = [...view.querySelectorAll('#prose h2, #prose h3')];
    if (hs.length > 22) hs = hs.filter(h => h.tagName === 'H2');
    if (hs.length > 2) {
      $('#toc').innerHTML = '<b>Contents</b>' + hs.map(h => { const n = h.querySelector('.num'); return `<a class="l${h.tagName[1]}" href="#" data-to="${h.id}">${n ? `<i>${esc(n.textContent)}</i>` : ''}${esc((h.querySelector('.tt') || h).textContent.replace(/\s*\([^)]*\)\s*$/, ''))}</a>`; }).join('');
      $('#toc').onclick = e => { const t = e.target.closest('a'); if (!t) return; e.preventDefault(); document.getElementById(t.dataset.to)?.scrollIntoView({ behavior: 'smooth' }); };
      const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { view.querySelectorAll('#toc a').forEach(x => x.classList.toggle('on', x.dataset.to === en.target.id)); } }), { rootMargin: '-80px 0px -70% 0px' });
      hs.forEach(h => io.observe(h)); active.push({ dispose: () => io.disconnect() });
    }
    $('#dropdraft')?.addEventListener('click', () => { drafts.drop(slug); route(); });
    if (m) { const v = keep(new Viewer($('#mv'), { bloom: true, zoom: false, distance: 0.85 })); v.load(m.src); }
    document.title = `${title} · All the Heavens`;
  },

  category(c) {
    const list = categories().find(([n]) => catSlug(n) === c);
    if (!list) return views.missing(c);
    const [name, arts] = list;
    setFaction(name === 'The Nephilim' ? 'nephilim' : null);
    view.innerHTML = `<section class="wiki-top"><div class="wrap" style="padding-block:28px">
      <nav class="crumbs"><a href="#wiki">Wiki</a><span>›</span><span>Category</span></nav><h1>${esc(name)}</h1><p class="lede">${arts.length} articles.</p></div></section>
      <section class="band" style="padding-top:28px"><div class="wrap"><div class="grid">${arts.map(card).join('')}</div></div></section>`;
  },

  async edit(slug, isNew) {
    if (!S.owner) return views.missing(slug);
    let text;
    if (isNew) {
      const d = drafts.get(slug);
      const title = slug === 'article' ? 'New article' : slug.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());
      text = d?.text || `---\ntitle: ${JSON.stringify(title)}\ncategory: "The World"\nvisibility: "private"\nsummary: "One or two sentences that open the article."\n---\nWrite the article here. Link other articles with [[Paraspace]] or [[michael-class|the Michaels]].\n\n## A section\n\n- A point\n`;
    } else {
      if (!article(slug)) return views.missing(slug);
      text = (await source(slug)).text;
    }
    view.innerHTML = `<div class="wrap">
      <div class="tools">
        <a class="btn sm ghost" href="${isNew ? '#wiki' : '#wiki-' + slug}">← ${isNew ? 'Wiki' : 'Back to article'}</a>
        ${isNew ? `<label class="ui muted" for="eslug">Address</label><input id="eslug" class="btn sm" style="background:var(--void);cursor:text" value="${esc(slug === 'article' ? '' : slug)}" placeholder="article-address">` : `<b class="ui">Editing ${esc(article(slug).title)}</b>`}
        <span class="sp"></span>
        <button class="btn sm" data-ins="**|**" title="Bold">B</button><button class="btn sm" data-ins="*|*" title="Italic"><i>I</i></button>
        <button class="btn sm" data-ins="\n## |\n" title="Heading">H</button><button class="btn sm" data-ins="[[|]]" title="Wiki link">[[ ]]</button>
        <button class="btn sm" id="copy">Copy Markdown</button>
        ${!isNew && drafts.get(slug) ? '<button class="btn sm" id="revert">Revert to original</button>' : ''}
        <button class="btn sm" id="save">Save draft</button>
        <button class="btn sm red" id="pub">Publish</button>
      </div>
      <p class="note">Front matter between the --- lines sets the title, category, summary, infobox and <code>visibility</code> (<code>"public"</code> for fans, <code>"private"</code> for the bible). Save draft keeps it in this browser; Publish commits it to the site, live in about a minute. <a href="#" id="pcfg">Publishing settings</a></p>
      <dialog class="search" id="pdlg" style="padding:20px"><form method="dialog" class="ui" style="display:grid;gap:10px">
        <h3 style="margin:0">Publishing settings</h3>
        <label>GitHub owner<input id="p_owner" class="btn sm" style="width:100%;cursor:text"></label>
        <label>Repository<input id="p_repo" class="btn sm" style="width:100%;cursor:text"></label>
        <label>Branch<input id="p_branch" class="btn sm" style="width:100%;cursor:text"></label>
        <label>Fine-grained token with Contents: read and write on that repository only<input id="p_token" type="password" class="btn sm" style="width:100%;cursor:text" autocomplete="off"></label>
        <p class="note">Kept in this browser only.</p>
        <div style="display:flex;gap:8px"><button class="btn sm red" value="ok">Save</button><button class="btn sm" value="cancel">Cancel</button></div>
      </form></dialog>
      <div class="editor"><textarea id="src" spellcheck="true" aria-label="Article source">${esc(text)}</textarea><div class="preview prose" id="pv"></div></div></div>`;
    const ta = $('#src'), pv = $('#pv');
    const draw = () => { const { meta, body } = parseFront(ta.value); pv.innerHTML = `<h1 style="margin-top:20px">${esc(meta.title || '')}</h1>${meta.summary ? `<p class="lede">${esc(meta.summary)}</p>` : ''}` + render(body); };
    let t; ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(draw, 120); }); draw();
    view.querySelectorAll('[data-ins]').forEach(b => b.onclick = () => {
      const [l, r] = b.dataset.ins.split('|'); const s = ta.selectionStart, e = ta.selectionEnd, sel = ta.value.slice(s, e);
      ta.setRangeText(l + sel + r, s, e, 'end'); ta.focus(); ta.selectionStart = s + l.length; ta.selectionEnd = s + l.length + sel.length; draw();
    });
    $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(ta.value); toast('Markdown copied'); } catch { ta.select(); toast('Select-all done: copy with Ctrl+C'); } };
    $('#revert')?.addEventListener('click', () => { drafts.drop(slug); toast('Draft discarded'); route(); });
    $('#save').onclick = () => {
      let s = slug;
      if (isNew) { s = slugify($('#eslug').value || parseFront(ta.value).meta.title || 'untitled'); if (article(s) && !article(s).local) return toast('That address is taken by an existing article'); }
      drafts.save(s, ta.value, isNew); toast('Draft saved in this browser'); location.hash = 'wiki-' + s;
    };
    ta.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); $('#save').click(); } });
    const pd = $('#pdlg'), F = ['owner', 'repo', 'branch', 'token'];
    $('#pcfg').onclick = e => { e.preventDefault(); const c = publishCfg.get(); F.forEach(k => $('#p_' + k).value = c[k] || ''); pd.showModal(); };
    pd.addEventListener('close', () => { if (pd.returnValue === 'ok') { publishCfg.set(Object.fromEntries(F.map(k => [k, $('#p_' + k).value.trim()]))); toast('Publishing settings saved'); } });
    $('#pub').onclick = async () => {
      let s = slug;
      if (isNew) { s = slugify($('#eslug').value || parseFront(ta.value).meta.title || 'untitled'); if (article(s) && !article(s).local) return toast('That address is taken by an existing article'); }
      const c = publishCfg.get(); if (!c.token) { $('#pcfg').click(); return; }
      $('#pub').disabled = true; $('#pub').textContent = 'Publishing…';
      try { await publish(s, ta.value); drafts.save(s, ta.value, isNew); drafts.drop(s); toast('Published. The site rebuilds in about a minute'); location.hash = 'wiki-' + s; }
      catch (err) { toast(err.message); $('#pub').disabled = false; $('#pub').textContent = 'Publish'; }
    };
  },

  chronicle() {
    const evs = S.index.filter(a => a.infobox?.Era || a.era).filter(a => !/^era-/.test(a.slug));
    view.innerHTML = `
      <section class="wiki-top band"><div class="wrap"><h1>The chronicle</h1>
        <p class="lede">Dates are <i>Anno Principis</i>, counted from the birth of the Crown Prince, in standard Annums. <a class="btn sm" href="#wiki-history" style="margin-left:8px">Read the full history</a></p>
        <div class="eras" style="margin-top:28px">${eraRows()}</div>
      </div></section>
      <section class="band"><div class="wrap"><h2>Key dates</h2><div class="dates">${KEYDATES.filter(k => S.owner || !k[2]).map(([y, t]) => `<div class="${KEY.has(y) ? 'k' : ''}"><b>${y}</b>${esc(t)}</div>`).join('')}</div></div></section>
      ${ERAS.map(([s, n, t, a, b]) => { const l = evs.filter(e => (e.era || e.infobox?.Era) === n); return `<section class="band" style="border-top:1px solid var(--steel);padding-block:40px"><div class="wrap"><div class="sec-head"><div><h2><a href="${eraHref(s)}" style="text-decoration:none">${n}: ${esc(t)}</a></h2><p>${a}–${b} A.P. <a href="${eraHref(s)}">Read this era in the history</a></p></div></div><div class="events">${l.map(k => `<a class="ev" href="#wiki-${k.slug}" data-peek="${k.slug}"><span class="d">${esc(k.infobox?.Date || '')}</span><span><b>${esc(k.title)}</b><p>${esc(k.summary || '')}</p></span></a>`).join('') || `<p class="muted ui">${s === 'era-viii' ? 'The Return; time ends.' : 'This part of the chronicle has not been told yet.'}</p>`}</div></div></section>`; }).join('')}`;
  },

  armory() {
    const R = 'assets/renders/';
    const sets = [
      ['Michael-class dreadnought', 'michael-class', ['michael-01-hero', 'michael-02-chase']],
      ['Cathedral-class heavy line cruiser', 'cathedral-class', ['cathedral-01-hero', 'cathedral-05-broadside', 'cathedral-03-stern']],
      ['Crusader-class light escort', 'crusader-class', ['crusader-01-hero', 'crusader-02-side', 'crusader-03-under']],
      ['Rapier, standard livery', 'fighter-force', ['rapier-standard-01-hoverfront34high', 'rapier-standard-04-hoverprofile', 'rapier-standard-05-afterburner']],
      ['Rapier, the Bones livery', 'crown-air-wing', ['rapier-bones-01-hoverfront34high', 'rapier-bones-04-hoverprofile', 'rapier-bones-05-afterburner']],
      ['Talon', 'nephilim-fighters', ['talon-01-frontquarter', 'talon-02-rearquarter', 'talon-03-highplan']],
    ];
    view.innerHTML = `<section class="wiki-top band"><div class="wrap"><h1>The armory</h1>
      <p class="lede">Open a fighter to turn it, work its controls and take it apart. Below them, the fleet in still renders.</p></div></section>
      <section class="band"><div class="wrap"><div class="sec-head"><div><h2>Inspect</h2><p>Working models, baked from the production files.</p></div></div><div class="grid two">${S.models.map(m => `<a class="card" href="#armory-${m.id}"><span class="thumb" style="background-image:url(${thumb(m)})"></span><span class="k">${esc(m.faction)} · ${esc(m.scale)}</span><h3>${esc(m.title)}</h3><p>${esc(m.blurb)}</p></a>`).join('')}</div>
      </div></section>
      <section class="band" style="border-top:1px solid var(--steel)"><div class="wrap"><div class="sec-head"><div><h2>Renders</h2><p>Select a render to see it at full size.</p></div></div>
        ${sets.map(([name, slug, imgs]) => `<div class="rset"><h3><a href="#wiki-${slug}">${esc(name)}</a></h3><div class="figs n${Math.min(imgs.length, 3)}">${imgs.map(n => `<figure class="fig"><a href="${R}${n}.jpg" data-zoom><img src="${R}${n}-900.jpg" alt="${esc(name)}" loading="lazy" decoding="async"></a></figure>`).join('')}</div></div>`).join('')}
      </div></section>`;
  },

  async inspect(id) {
    const m = model(id);
    if (!m) return views.armory();
    setFaction(m.faction === 'Nephilim' ? 'nephilim' : null);
    const lights = Object.entries(LIGHTS).map(([k, L]) => `<option value="${k}">${L.label}</option>`).join('');
    view.innerHTML = `<div class="armory">
      <div id="stage"><div class="vload" id="vl">Loading model…</div><div class="vhud">Drag to orbit · scroll to zoom · right-drag to pan</div></div>
      <aside>
        <nav class="crumbs"><a href="#armory">Armory</a><span>›</span><span>${esc(m.faction)}</span></nav>
        <h1>${esc(m.title)}</h1><p>${esc(m.blurb)}</p>
        ${m.article ? `<a class="btn sm" href="#wiki-${m.article}">Read the wiki article</a>` : ''}
        <div class="stats" id="st"></div>
        <div class="row">
          <button class="btn sm" id="rot" aria-pressed="true">Auto-rotate</button>
          <button class="btn sm" id="wf" aria-pressed="false">Wireframe</button>
          <button class="btn sm" id="hs" aria-pressed="true" ${m.hotspots?.length ? '' : 'hidden'}>Hotspots</button>
          <button class="btn sm" id="rs">Reset view</button>
          <button class="btn sm" id="fs">Full screen</button>
        </div>
        ${m.controls ? `<div class="ctl" id="ctl">${controlsHTML(m.controls)}</div>` : `${(m.toggles || []).map((t, i) => `<button class="btn sm" data-tg="${i}" aria-pressed="false" style="margin-bottom:12px">${esc(t.label)}</button>`).join('')}<label for="ex">Exploded view</label><input id="ex" type="range" min="0" max="1" step="0.01" value="0">`}
        <label for="lt">Lighting</label><select id="lt">${lights}</select>
        <details class="partsdd" id="pdd"><summary><span>Show or hide parts</span><span class="muted" id="pcount"></span></summary><div class="pbar"><button class="btn sm" id="pall" type="button">Show all</button><button class="btn sm" id="pnone" type="button">Hide all</button></div><ul class="parts" id="parts"></ul></details>
        ${m.hotspots?.length ? `<label>Hotspots</label><ol class="ui" style="padding-left:1.2em;margin:0">${m.hotspots.map((h, i) => `<li><a href="#" data-h="${i}">${esc(h.label)}</a></li>`).join('')}</ol>` : ''}
      </aside></div>${m.plan ? `<section class="band gpband"><div class="wrap"><h2>Armament plan</h2><div class="gp" data-plan="${esc(m.plan)}"></div></div></section>` : ''}`;
    mountPlans();
    const stage = $('#stage');
    const v = keep(new Viewer(stage, { pan: true, ...(m.view ? { dir: m.view } : {}) }));
    let tip;
    const closeTip = () => { tip?.remove(); tip = null; v.pins.forEach(p => p.b.classList.remove('on')); };
    const pick = (h, i, b) => {
      closeTip(); b.classList.add('on');
      tip = document.createElement('div'); tip.className = 'tip';
      tip.innerHTML = `<b>${esc(h.label)}</b><p>${esc(h.text)}</p>${h.link ? `<a href="#wiki-${h.link}">Read more →</a>` : ''}`;
      stage.append(tip);
      const r = b.getBoundingClientRect(), s = stage.getBoundingClientRect();
      tip.style.left = Math.min(s.width - tip.offsetWidth - 10, Math.max(10, r.left - s.left + 20)) + 'px';
      tip.style.top = Math.min(s.height - tip.offsetHeight - 10, Math.max(10, r.top - s.top - 10)) + 'px';
    };
    stage.addEventListener('pointerdown', e => { if (!e.target.closest('.tip,.pin')) closeTip(); });
    const after = () => {
      $('#vl').remove?.();
      const st = v.stats(), d = v.size;
      groups = [];
      $('#st').innerHTML = `<div><b>${st.tris.toLocaleString()}</b><span>Triangles</span></div><div><b>${m.rig ? new Set(v.parts.map(p => p.userData.label).filter(k => !/~|^FX /.test(k))).size : st.parts}</b><span>Parts</span></div><div><b>${st.materials}</b><span>Materials</span></div><div><b>${m.scale || '—'}</b><span>Scale in canon</span></div>`;
      groups = [...v.parts.reduce((g, p) => { const k = p.userData.label || 'Part'; if (!/~|^FX /.test(k)) (g.get(k) || g.set(k, []).get(k)).push(p); return g; }, new Map())];
      $('#parts').innerHTML = groups.map(([k], i) => `<li data-i="${i}"><input type="checkbox" checked aria-label="Show ${esc(k)}" tabindex="-1">${esc(k)}</li>`).join('');
      $('#pcount').textContent = groups.length;
      v.setHotspots(m.hotspots, stage, pick);
      const setTg = (t, on) => v.parts.forEach(p => { const k = p.userData.label; if (k === t.show) p.layers.set(on ? 0 : 1); else if (k === t.hide) p.layers.set(on ? 1 : 0); });
      (m.toggles || []).forEach(t => setTg(t, false));
      view.querySelectorAll('[data-tg]').forEach(b => b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); setTg(m.toggles[+b.dataset.tg], on); });
    };
    let groups = [];
    $('#parts').onclick = e => { const li = e.target.closest('li'); if (!li) return; const ps = groups[li.dataset.i][1]; const show = li.classList.contains('off'); ps.forEach(p => p.layers.set(show ? 0 : 1)); li.classList.toggle('off', !show); li.querySelector('input').checked = show; };
    const setAll = show => view.querySelectorAll('#parts li').forEach(li => { groups[li.dataset.i][1].forEach(p => p.layers.set(show ? 0 : 1)); li.classList.toggle('off', !show); li.querySelector('input').checked = show; });
    $('#pall').onclick = () => setAll(true); $('#pnone').onclick = () => setAll(false);
    $('#parts').onpointerover = e => { const li = e.target.closest('li'); view.querySelectorAll('.parts li').forEach(x => x.classList.toggle('hot', x === li)); };
    try {
      await v.load(m.src, ev => { if (ev.total) $('#vl').textContent = `Loading model… ${Math.round(ev.loaded / ev.total * 100)}%`; });
      if (m.rig) bindRig(v, m, await (await fetch(m.rig)).json());
      after();
    } catch (err) { $('#vl').textContent = 'This model could not be loaded: ' + err.message; }
    const tog = (b, f) => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); f(on); };
    $('#rot').onclick = e => tog(e.currentTarget, on => { v.opts.autoRotate = on; v.controls.autoRotate = on; });
    $('#wf').onclick = e => tog(e.currentTarget, on => v.wire(on));
    $('#hs').onclick = e => tog(e.currentTarget, on => { v.showPins(on); closeTip(); });
    $('#rs').onclick = () => { v.frameView(); if ($('#ex')) { $('#ex').value = 0; v.setExplode(0); } };
    $('#fs').onclick = () => { stage.requestFullscreen?.().catch(() => toast('Full screen is not available here')); };
    if ($('#ex')) $('#ex').oninput = e => v.setExplode(+e.target.value);
    $('#lt').onchange = e => v.setLight(e.target.value);
    view.querySelectorAll('[data-h]').forEach(a => a.onclick = e => { e.preventDefault(); const i = +a.dataset.h; pick(m.hotspots[i], i, v.pins[i].b); });
  },

  brand() { view.innerHTML = BRAND; },

  missing(slug) {
    view.innerHTML = `<section class="band"><div class="wrap"><h1>Lost in Paraspace</h1><p class="lede">There is no page called “${esc(slug)}” yet.</p><div class="cta" style="display:flex;gap:10px"><a class="btn red" href="#new-${esc(slugify(slug))}">Create it</a><a class="btn" href="#wiki">Back to the wiki</a></div></div></section>`;
  },
};

// Ship control panels (production models with a baked rig).
// Armament plan: hull silhouettes with every gun mount plotted, drawn once on a canvas per view.
const GP = { spinal: ['#f3efe6', 0], heavy3: ['#d9434a', 4.2], std3: ['#e8837a', 3.6], heavy2: ['#c9aa5e', 3.6], med2: ['#e3cf9a', 3], dp: ['#f3efe6', 2.4], pipl: ['#c2764a', 3], rotary: ['#9fdcf0', 2.2], pdquad: ['#5fa9c4', 1.5], small: ['#cfc9b8', 1] };
function mountPlans() {
  view.querySelectorAll('.gp[data-plan]').forEach(async box => {
    let d; try { d = await (await fetch(box.dataset.plan)).json(); } catch { box.textContent = 'The armament plan could not be loaded.'; return; }
    const off = new Set();
    box.innerHTML = `<p class="gp-sum">Every mount on the hull: <b>${d.total.toLocaleString()}</b> in all. Choose a weapon to hide or show it.</p>
      <div class="gp-leg">${d.types.map(t => `<button type="button" data-t="${t.id}" aria-pressed="true"><i style="background:${GP[t.id][0]}"></i><span>${esc(t.label)}${t.note ? `<small>${esc(t.note)}</small>` : ''}</span><b>${t.n.toLocaleString()}</b></button>`).join('')}</div>
      ${d.views.map(v => `<figure class="gp-v"><figcaption>${esc(v.label)}</figcaption><div class="gp-c" style="aspect-ratio:${v.w}/${v.h}"><img src="${v.img}" alt=""><canvas data-v="${v.id}" role="img" aria-label="${esc(v.label)}: gun mounts plotted on the hull"></canvas></div></figure>`).join('')}
      <p class="gp-note">${esc(d.mirror || '')} Bow to the right.</p>`;
    const draw = () => box.querySelectorAll('canvas').forEach(c => {
      const v = d.views.find(x => x.id === c.dataset.v), r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1);
      if (!r.width) return;
      c.width = Math.round(r.width * k); c.height = Math.round(r.height * k);
      const g = c.getContext('2d'), s = Math.max(.4, r.width / 1100) * k;
      for (const id of ['small', 'pdquad', 'rotary', 'dp', 'pipl', 'med2', 'heavy2', 'std3', 'heavy3']) {
        const p = v.pts[id]; if (!p || off.has(id)) continue;
        const [col, rad] = GP[id]; g.fillStyle = col; g.beginPath();
        for (let i = 0; i < p.length; i += 2) { const x = p[i] / 1e4 * c.width, y = p[i + 1] / 1e4 * c.height, q = Math.max(.5 * k, rad * s); g.moveTo(x + q, y); g.arc(x, y, q, 0, 6.2832); }
        g.fill();
      }
    });
    box.querySelector('.gp-leg').onclick = e => { const b = e.target.closest('button'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); on ? off.delete(b.dataset.t) : off.add(b.dataset.t); draw(); };
    let t; const rz = () => { clearTimeout(t); t = setTimeout(draw, 120); };
    addEventListener('resize', rz); active.push({ dispose: () => removeEventListener('resize', rz) });
    draw();
  });
}
function controlsHTML(list) {
  return list.map((c, i) => {
    if (c.type === 'group') return `<h3 class="ctl-h">${esc(c.label)}</h3>`;
    if (c.type === 'slider') return `<div class="ctl-s"><label for="c${i}">${esc(c.label)} <output id="o${i}">0</output></label><input id="c${i}" data-i="${i}" type="range" min="${c.min ?? 0}" max="${c.max ?? 1}" step="0.01" value="0">${c.ends ? `<div class="ends"><span>${esc(c.ends[0])}</span><span>${esc(c.ends[1])}</span></div>` : ''}</div>`;
    if (c.type === 'toggle' || c.type === 'system') return `<button class="btn sm tog" data-i="${i}" aria-pressed="${c.type === 'system'}">${esc(c.label)}</button>${c.note ? `<p class="note">${esc(c.note)}</p>` : ''}`;
    if (c.type === 'hold') return `<button class="btn sm tog" data-i="${i}" data-hold aria-pressed="false">${esc(c.label)}</button>`;
    if (c.type === 'buttons') return `<div class="row">${c.items.map((b, j) => `<button class="btn sm" data-i="${i}" data-j="${j}">${esc(b.label)}</button>`).join('')}</div>`;
    return '';
  }).join('');
}
function bindRig(v, m, json) {
  const rig = new Rig(v.model, json, FX[m.id]); v.rig = rig;
  const C = m.controls, box = $('#ctl'); if (!box) return;
  const sliders = C.map((c, i) => c.type === 'slider' ? i : -1).filter(i => i >= 0);
  const show = () => { for (const i of sliders) { const c = C[i], el = $('#c' + i), u = rig.get(c.ch) * (c.invert ? -1 : 1); if (document.activeElement !== el) el.value = u; $('#o' + i).textContent = (c.min < 0 && u > 0 ? '+' : '') + Math.round(u * 100) + '%'; } };
  rig.onTween = show;
  box.oninput = e => { const i = e.target.dataset.i; if (i === undefined) return; const c = C[i]; rig.set(c.ch, +e.target.value * (c.invert ? -1 : 1)); delete rig.tweens?.[c.ch]; show(); };
  let demo = null;
  const stopDemo = () => { if (demo) { clearInterval(demo); demo = null; } };
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.dataset.hold !== undefined) return;
    const c = C[b.dataset.i];
    if (c.type === 'buttons') {
      const a = c.items[b.dataset.j].action; stopDemo();
      for (const ch of ['pitch', 'roll', 'yaw']) rig.tween(ch, 0, 0.6);
      if (a === 'demo') {
        let t = 0; v.controls.autoRotate = false;
        demo = setInterval(() => { t += 0.05; rig.set('pitch', 0.8 * Math.sin(t * 0.9)); rig.set('roll', 0.9 * Math.sin(t * 0.55 + 1)); rig.set('yaw', 0.7 * Math.sin(t * 0.7 + 2)); if (!rig.tweens?.throttle && rig.get('throttle') < 0.7) rig.tween('throttle', 0.85, 2); show(); if (t > 24) { stopDemo(); for (const ch of ['pitch', 'roll', 'yaw']) rig.tween(ch, 0, 0.8); } }, 50);
      }
      return;
    }
    const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on);
    if (c.type === 'system') { rig.systems[c.id] = on; return; }
    for (const ch of [c.ch, ...(c.also || [])]) rig.tween(ch, on ? 1 : 0, c.dur || 1.5);
  };
  const hold = (e, on) => { const b = e.target.closest('[data-hold]'); if (!b) return; b.setAttribute('aria-pressed', on); rig.set(C[b.dataset.i].ch, on ? 1 : 0); };
  box.onpointerdown = e => hold(e, true);
  box.onpointerup = box.onpointerleave = e => hold(e, false);
  box.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.dataset.hold !== undefined) { e.preventDefault(); hold(e, true); } };
  box.onkeyup = e => { if (e.target.dataset.hold !== undefined) hold(e, false); };
  addEventListener('hashchange', stopDemo, { once: true });
  rig.update(0); show();
}
// Nephilim pages and models wear the Renowned palette.
function setFaction(f) { if (f === 'nephilim') document.body.dataset.faction = 'nephilim'; else delete document.body.dataset.faction; }

function reachSVG() {
  const rings = [['Nephilim space', 'nephilim', 250, '#1a0c17'], ['The Stretch', 'the-reaches', 205, '#25262a'], ['The Spokelands', 'the-reaches', 165, '#2a2b30'], ['The Middling', 'the-reaches', 125, '#1b1b1f'], ['Outer Core', 'the-reaches', 85, '#36373d'], ['The Core', 'the-reaches', 48, '#3e3f46']];
  return `<svg viewBox="-260 -260 520 520" role="img" aria-label="Map of the five Reaches around Earth">
    ${rings.map(([n, s, r, f], i) => `<a href="#wiki-${s}"><circle r="${r}" fill="${f}" stroke="${i ? '#4a4b52' : '#5a3a66'}" stroke-width="1"/></a>`).join('')}
    <circle r="5" fill="#ece6d8"/><text x="10" y="4">Earth</text>
    <circle cx="20" cy="-26" r="4" fill="#a8873f"/><text x="28" y="-22">Astrea Vulcanus</text>
    ${rings.map(([n, s, r], i) => `<text x="0" y="${-(r - 15)}" text-anchor="middle" fill="${i ? '#f3efe6' : '#c2544a'}">${n}</text>`).join('')}
    <circle cx="-150" cy="170" r="5" fill="#6e1014"/><text x="-140" y="174">Bashan</text>
  </svg>`;
}

const BRAND = `
<section class="wiki-top band"><div class="wrap"><h1>Brand identity</h1><p class="lede">How All the Heavens looks, sounds and builds. Use this page when making anything for The Final Crusade: covers, trailers, store pages and the site itself.</p></div></section>
<section class="band"><div class="wrap">
  <h2>The mark</h2>
  <p style="max-width:44em">Two raised angel wings that meet in a point, so the pair reads as a V. Each wing is five swept feathers, the leading feather hooked like a blade. The same wings stand in for the V of HEAVENS in the wordmark.</p>
  <div class="lockups">
    <div class="lockup wide"><div class="brand" style="transform:scale(1.45)">${document.querySelector('.top .brand')?.innerHTML.replace(/id="v([mg])"/g, 'id="bv$1"').replace(/url\(#v([mg])\)/g, 'url(#bv$1)') || ''}</div></div>
    <div class="lockup"><img src="assets/mark.svg" width="140" height="140" alt="The mark alone"></div>
    <div class="lockup light"><img src="assets/mark-ink.svg" width="120" height="120" alt="The one-colour mark"></div>
  </div>
  <div class="spec" style="margin-top:28px"><div class="lbl">Clear space</div><div>Keep the width of the leading feather clear on every side. Never set the mark smaller than 20px on screen or 8mm in print.</div></div>
  <div class="spec"><div class="lbl">Grounds</div><div>The gold mark sits on Kingdom black or Nephilim black. On bone, paper or gold, use the one-colour ink mark.</div></div>
</div></section>
<section class="band" style="border-top:1px solid var(--steel)"><div class="wrap">
  <h2>Colour</h2><p style="max-width:44em">One palette for the site and the reels. The Kingdom is black, bone white and a muted antique gold, with Crusade red kept for emphasis. The Nephilim are near-black and bone white; dark violet and dark red appear only as blocks and grounds, and mauve and ember carry any coloured lettering so it stays legible.</p>
  <h3 style="margin-top:28px">The Kingdom</h3>
  <div class="swatches">${[
    ['Black', '#0B0B0D', 'Ground of every Kingdom page'], ['Panel', '#141417', 'Cards, infoboxes, raised panels'], ['Rule', '#2C2C31', 'Rules and borders'], ['Ash', '#A9A498', 'Secondary text'],
    ['Bone white', '#F3EFE6', 'Text, the mark, light reading bands'], ['Gold', '#A8873F', 'The accent, used sparingly: current place, rules'], ['Gold sheen', 'linear-gradient(100deg,#8f7233,#A8873F 34%,#C9AA5E 50%,#A8873F 66%,#8f7233)', 'Gold as metal: a slight sheen, never bright'], ['Gold ink', '#C9AA5E', 'Gold that must be read as text'], ['Crusade red', '#B3262B', 'Emphasis: the main action on a page, the Bones’ livery'],
  ].map(([n, h, u]) => `<div class="sw"><i style="background:${h}"></i><div><b>${n}</b><br><code>${h}</code><br><span class="muted">${u}</span></div></div>`).join('')}</div>
  <h3 style="margin-top:28px">The Nephilim</h3>
  <div class="swatches" data-faction="nephilim" style="background:none">${[
    ['Black', '#0E0810', 'Ground of Nephilim pages'], ['Bone white', '#F3EFE6', 'Text'], ['Dark violet', '#3A1030', 'Blocks, shapes and grounds only'], ['Dark red', '#6E1014', 'Blocks, shapes and grounds only'], ['Mauve', '#B58AA8', 'Lettering: secondary text'], ['Ember', '#C2544A', 'Lettering: links and key words'],
  ].map(([n, h, u]) => `<div class="sw"><i style="background:${h}"></i><div><b>${n}</b><br><code>${h}</code><br><span class="muted">${u}</span></div></div>`).join('')}</div>
  <h3 style="margin-top:28px">Shared</h3>
  <div class="swatches">${[['Paraspace', '#9fdcf0', 'Drive glow, hotspots, focus rings']].map(([n, h, u]) => `<div class="sw"><i style="background:${h}"></i><div><b>${n}</b><br><code>${h}</code><br><span class="muted">${u}</span></div></div>`).join('')}</div>
  <div class="spec" style="margin-top:24px"><div class="lbl">Proportion</div><div>Mostly black and bone. Gold marks where you are or what was earned; red marks the one thing to do next. If a layout looks gold or red, it has too much.</div></div>
</div></section>
<section class="band" style="border-top:1px solid var(--steel)"><div class="wrap">
  <h2>Type</h2>
  <p style="max-width:44em">The same faces as the reels. The Kingdom reads in Roman capitals and Garamond with a plain sans for figures; the Nephilim have their own pair, familiar at a glance and wrong on a second look.</p>
  <h3 style="margin-top:20px">The Kingdom</h3>
  <div class="spec"><div class="lbl">Key words and titles<br>Cinzel 600</div><div><div style="font:600 46px/1.05 var(--f-display)">ALL THE HEAVENS</div><p class="muted ui">Capitals. The wordmark and the one title on each page.</p></div></div>
  <div class="spec"><div class="lbl">Running words<br>EB Garamond</div><div><div style="font:600 34px/1.1 var(--f-head)">The Assault on Astrea Vulcanus</div><p style="font-size:20px;max-width:36em">The Eye of God charges through the entire engagement. The Michaels cripple the Abaddons so they cannot flee, while the other Nephilim forces do. The Eye fires once.</p><p class="muted ui">Headings in sentence case and every paragraph a reader reads. 18 to 19px on screen, 70 characters a line at most.</p></div></div>
  <div class="spec"><div class="lbl">Figures, dates and labels<br>Lato</div><div><p class="ui" style="font-size:18px">3318 to 12001 · 72 million hulls · Navigation, buttons, captions</p><p class="muted ui">Labels in sentence case.</p></div></div>
  <h3 style="margin-top:20px">The Nephilim</h3>
  <div data-faction="nephilim" style="background:none">
  <div class="spec"><div class="lbl">Key words and titles<br>Cormorant Unicase 600</div><div><div style="font:600 44px/1.05 var(--f-display)">The Renowned</div><p class="muted ui">One case for capitals and small letters alike.</p></div></div>
  <div class="spec"><div class="lbl">Running words<br>Jost</div><div><p style="font:18px/1.6 var(--f-text);max-width:36em">Mourner muscle drives its control surfaces, and its thrust vectoring is exceptional.</p><p class="muted ui">Paragraphs, labels and figures on Nephilim pages.</p></div></div>
  </div>
</div></section>
<section class="band" style="border-top:1px solid var(--steel)"><div class="wrap">
  <h2>Voice</h2>
  <p style="max-width:44em">Write as a Kingdom chronicler: certain, plain and grave. The setting’s thematic core is the voice’s brief.</p>
  <div class="rules">
    <div><b>Faith under certainty</b>State what is true without hedging. The King’s will is done, even when it does not look like it.</div>
    <div><b>Obedience over understanding</b>Show orders kept at cost; do not explain them away.</div>
    <div><b>Tragedy without relativism</b>Grief is real, and so is evil. Never soften the Nephilim into misunderstood foes.</div>
    <div><b>The righteous are scarred</b>Victories cost. Name the dead, the ships lost, the crews who did not come home.</div>
    <div class="no"><b>Avoid</b>Irony about the faith, gore for its own sake, modern slang in in-world text, and exclamation marks.</div>
    <div><b>Names</b>Ships in italics (<i>White Raven</i>). Classes with a hyphen (Michael-class). Dates as numbers with A.P. on first use.</div>
  </div>
</div></section>
<section class="band" style="border-top:1px solid var(--steel)"><div class="wrap">
  <h2>In 3D</h2>
  <p style="max-width:44em">Models share one material set so every render belongs to the same world. Light from one key direction, rimmed in Paraspace cyan, against Kingdom black or Nephilim black and a cold starfield.</p>
  <div class="swatches">${[
    ['Hull steel', '#6a6f78', 'Kingdom warships, metallic 0.8'], ['Bone white', '#d6d0c2', 'Spires, trim, the Bones'], ['Bones red', '#7e1219', 'Bones livery'], ['Gallery light', '#f3c98a', 'Emissive windows'],
    ['Drive glow', '#9fdcf0', 'Emissive engines and weapons'], ['Mourner flesh', '#3a2a2a', 'Nephilim living hulls'], ['Crystal armor', '#14101a', 'Nephilim armor, near-mirror'], ['Quasar lance', '#ff3b2b', 'Nephilim weapons, emissive'],
  ].map(([n, h, u]) => `<div class="sw"><i style="background:${h}"></i><div><b>${n}</b><br><code>${h}</code><br><span class="muted">${u}</span></div></div>`).join('')}</div>
  <div class="spec" style="margin-top:24px"><div class="lbl">Delivering models</div><div>Export glTF binary (.glb), Y up, metres, PBR metallic-roughness. Name every mesh for what it is: the armory lists parts by name. Keep a hero ship under 10 MB.</div></div>
</div></section>`;

// ---------------- Search ----------------
const dlg = $('#search'), sq = $('#sq'), sr = $('#sr');
let sel = 0, results = [];
function score(a, q) {
  const t = a.title.toLowerCase(); let s = 0;
  if (t === q) s += 100; else if (t.startsWith(q)) s += 60; else if (t.includes(q)) s += 40;
  if ((a.aliases || []).some(x => x.toLowerCase().includes(q))) s += 25;
  if ((a.summary || '').toLowerCase().includes(q)) s += 10;
  return s;
}
const hl = (s, q) => esc(s).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), m => `<mark>${m}</mark>`);
async function runSearch() {
  const q = sq.value.trim().toLowerCase();
  if (!q) { results = recent.list().map(article).filter(Boolean).map(a => ({ a })); draw('Recently read'); return; }
  results = S.index.map(a => ({ a, s: score(a, q) })).filter(x => x.s).sort((x, y) => y.s - x.s);
  draw();
  const txt = await fullText(n => { if (!S.text) $('#shint').textContent = `Loading full text… ${(n / 1024).toFixed(0)} KB`; });
  if (sq.value.trim().toLowerCase() !== q) return;
  const seen = new Set(results.map(x => x.a.slug));
  for (const [slug, t] of Object.entries(txt)) {
    const i = t.toLowerCase().indexOf(q); if (i < 0) continue;
    const snip = (i > 60 ? '…' : '') + t.slice(Math.max(0, i - 60), i + q.length + 90) + '…';
    const r = results.find(x => x.a.slug === slug); if (r) { r.snip = snip; continue; }
    if (!seen.has(slug) && article(slug)) results.push({ a: article(slug), s: 1, snip });
  }
  draw();
}
function draw(head) {
  const q = sq.value.trim();
  sel = Math.min(sel, Math.max(0, results.length - 1));
  sr.innerHTML = results.slice(0, 40).map((x, i) => `<li role="option" aria-selected="${i === sel}"><a href="#wiki-${x.a.slug}"><b>${q ? hl(x.a.title, q) : esc(x.a.title)}</b><span>${esc(x.a.category)}${x.snip ? ' · ' + (q ? hl(x.snip, q) : esc(x.snip)) : x.a.summary ? ' · ' + esc(x.a.summary.slice(0, 120)) : ''}</span></a></li>`).join('') || `<li class="hint">No articles match. <a href="#new-${slugify(q)}">Create “${esc(q)}”</a></li>`;
  $('#shint').innerHTML = head ? esc(head) : `${results.length} results · ↑↓ to move · Enter to open · Esc to close`;
}
function openSearch(q = '') { sq.value = q; sel = 0; if (!dlg.open) dlg.showModal(); runSearch(); sq.focus(); }
sq.addEventListener('input', () => { sel = 0; runSearch(); });
sq.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, results.length - 1); draw(); e.preventDefault(); }
  if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); }
  if (e.key === 'Enter') { const r = results[sel]; if (r) { location.hash = 'wiki-' + r.a.slug; dlg.close(); } }
});
sr.addEventListener('click', e => { if (e.target.closest('a')) dlg.close(); });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
$('#sbtn').onclick = () => openSearch();
addEventListener('keydown', e => {
  if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { e.preventDefault(); openSearch(); }
});

// ---------------- Link previews ----------------
let peekEl, peekT;
document.addEventListener('pointerover', e => {
  const a = e.target.closest?.('[data-peek]'); if (!a || e.pointerType === 'touch') return;
  clearTimeout(peekT);
  peekT = setTimeout(() => {
    const x = article(a.dataset.peek); if (!x || a.classList.contains('card') || !a.isConnected || !a.matches(':hover')) return;
    peekEl?.remove(); peekEl = document.createElement('div'); peekEl.className = 'peek';
    peekEl.innerHTML = `<span class="k">${esc(x.category)}</span><b>${esc(x.title)}</b><p>${esc(x.summary || '')}</p>`;
    document.body.append(peekEl);
    const r = a.getBoundingClientRect(); const below = r.bottom + peekEl.offsetHeight + 12 < innerHeight;
    peekEl.style.left = Math.min(innerWidth - peekEl.offsetWidth - 12, Math.max(12, r.left)) + 'px';
    peekEl.style.top = (below ? r.bottom + 8 : r.top - peekEl.offsetHeight - 8) + 'px';
  }, 350);
});
function hidePeek() { clearTimeout(peekT); peekEl?.remove(); peekEl = null; }
document.addEventListener('pointerout', e => { if (e.target.closest?.('[data-peek]')) hidePeek(); });
// A followed link replaces the page under the pointer, so pointerout never comes: hide on click, scroll and navigation too.
for (const ev of ['pointerdown', 'click', 'wheel', 'keydown']) document.addEventListener(ev, hidePeek, { capture: true, passive: true });
addEventListener('hashchange', hidePeek); addEventListener('scroll', hidePeek, { passive: true });

// ---------------- Toast ----------------
// Content under an h3 is indented beneath its banner, so the hierarchy reads at a glance.
function nestSections(root) {
  if (!root) return;
  const stop = n => /^H[23]$/.test(n.tagName) || n.matches('.note, .pager, .events, .draftbar');
  for (const h of [...root.querySelectorAll(':scope > h3')]) {
    const box = document.createElement('div'); box.className = 'sub';
    let n = h.nextElementSibling;
    while (n && !stop(n)) { const next = n.nextElementSibling; box.append(n); n = next; }
    if (box.childElementCount) h.after(box);
  }
}
function toast(msg) { const t = document.createElement('div'); t.className = 'peek'; t.style.cssText = 'left:50%;bottom:24px;top:auto;transform:translateX(-50%);width:auto'; t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 2400); }

// Renders open at full size in place.
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[data-zoom]'); if (!a || e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  const d = document.createElement('dialog'); d.className = 'zoom';
  d.innerHTML = `<img src="${esc(a.getAttribute('href'))}" alt="${esc(a.querySelector('img')?.alt || '')}"><form method="dialog"><button class="btn sm">Close</button></form>`;
  document.body.append(d); d.showModal();
  d.addEventListener('click', ev => { if (ev.target === d || ev.target.tagName === 'IMG') d.close(); });
  d.addEventListener('close', () => d.remove());
});

// ---------------- Router ----------------
function setActiveNav(section) {
  document.querySelectorAll('.nav a').forEach(a => a.dataset.s === section ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
async function route() {
  cleanup(); hidePeek(); if (dlg.open) dlg.close();
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  let m, section = h.split('-')[0];
  document.title = 'All the Heavens';
  view.style.animation = 'none'; void view.offsetWidth; view.style.animation = '';
  setFaction(null);
  if (h === 'home') views.home();
  else if (h === 'wiki') views.wiki();
  else if ((m = /^wiki-(era-[ivx]+)$/.exec(h))) return location.replace('#wiki-history/' + m[1]);
  else if ((m = /^wiki-([^/]+)\/(.+)$/.exec(h))) { await views.article(m[1]); const t = view.querySelector(`[data-anchor="${CSS.escape(m[2])}"], #h-${CSS.escape(m[2])}`); if (t) { requestAnimationFrame(() => t.scrollIntoView()); setActiveNav('wiki'); return; } }
  else if ((m = /^wiki-(.+)$/.exec(h))) await views.article(m[1]);
  else if ((m = /^edit-(.+)$/.exec(h))) await views.edit(m[1]);
  else if ((m = /^new-(.+)$/.exec(h))) await views.edit(m[1], true);
  else if ((m = /^cat-(.+)$/.exec(h))) views.category(m[1]);
  else if (h === 'chronicle') views.chronicle();
  else if (h === 'armory') views.armory();
  else if ((m = /^armory-(.+)$/.exec(h))) await views.inspect(m[1]);
  else if (h === 'brand') views.brand();
  else if (/^az-/.test(h)) return;
  else views.missing(h);
  if (['edit', 'new', 'cat'].includes(section)) section = 'wiki';
  setActiveNav(section);
  scrollTo(0, 0);
}

{
  try {
    await boot();
    $('#boot')?.remove();
    addEventListener('hashchange', route);
    await route();
  } catch (err) {
    view.innerHTML = `<section class="band"><div class="wrap"><h1>The archive did not load</h1><p class="lede">${esc(err.message)}</p><p class="muted ui">Serve this folder over HTTP (for example <code>npx serve site</code>); browsers block file:// fetches.</p></div></section>`;
  }
}
