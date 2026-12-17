// Seeds the wiki from the worldbuilding document.
// Usage: node tools/seed-wiki.mjs <source.txt> <outDir>
// Each article is a slice of the source between headings, cleaned into Markdown,
// with front matter (title, category, era, summary, infobox, model, aliases).
import fs from 'node:fs';
import path from 'node:path';

const [src, out] = process.argv.slice(2);
const L = fs.readFileSync(src, 'utf8').replace(/\u200b/g, '').replace(/\u00a0/g, ' ').split('\n');
const lvl = s => { const m = /^(#{1,6})\s/.exec(s); return m ? m[1].length : 0; };

// Find the line (1-based) of a heading whose text starts with `t`, searching from `from`.
function find(t, from = 380) {
  for (let i = from - 1; i < L.length; i++) {
    const s = L[i].replace(/^\s+/, '');
    if (lvl(s) && s.replace(/^#+\s*/, '').replace(/\*/g, '').startsWith(t)) return i + 1;
  }
  throw new Error('heading not found: ' + t);
}
// Slice from heading line to next heading of level <= its level (or any heading if shallow).
function slice(start, { shallow = false, end } = {}) {
  const h = L[start - 1].trim(); const lv = lvl(h);
  let i = start;
  if (!end) {
    for (; i < L.length; i++) { const l = lvl(L[i].trim()); if (l && (shallow || l <= lv)) break; }
    end = i + 1;
  }
  return { head: h, lv, body: L.slice(start, end - 1) };
}

function clean(lines, baseLv) {
  return lines.map(raw => {
    let s = raw.replace(/^[\t ]+/, '');
    s = s.replace(/\*{4}&\*{4}/g, '&');
    const m = /^(#{1,6})\s+(.*)$/.exec(s);
    if (m) { const n = Math.min(6, Math.max(2, m[1].length - baseLv + 1)); return '#'.repeat(n) + ' ' + m[2].replace(/\*\*/g, '').trim(); }
    // tidy bold with inner trailing spaces: **Motto: **x -> **Motto:** x
    s = s.replace(/\*\*([^*\n]+?)\s+\*\*(?=\S)/g, '**$1** ');
    s = s.replace(/\*\*\*([^*]+?)\*\*\*\* \*/g, '***$1***');
    s = s.replace(/\*\*\*\*/g, '');
    s = s.replace(/(^|[^*])\*([^*\n]+?) \*(?=[\w’'])/g, '$1*$2* '); // *Big Iron *was -> *Big Iron* was
    return s;
  }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

const A = [];
function add(slug, title, cat, start, opt = {}) {
  const sl = slice(start, opt);
  A.push({ slug, title, cat, sl, ...opt });
}
const C = { chron: 'Chronicle', faith: 'Faith', world: 'The World', neph: 'The Nephilim', navy: 'Kingdom Navy', forces: 'Kingdom Forces' };

// ---------- World ----------
add('overview', 'The Final Crusade', C.world, find('Historical Summary Overview', 370), { aliases: ['Final Crusade'], model: 'astrea-vulcanus', featured: true });
A.push({ slug: 'dates-and-the-annum', title: 'Dates and the Annum', cat: C.world, sl: { head: '# Dates', lv: 1, body: L.slice(343, 380) }, aliases: ['Anno Principis', 'Annum', 'Annums'] });
add('the-reaches', 'The Reaches and Territories', C.world, find('Humanity’s Reaches', 1200), { aliases: ['The Stretch', 'The Middling', 'The Spokelands', 'Spokelands', 'Outer Core', 'The Reichlands', 'Reichlands', 'Reaches'] });
add('paraspace', 'Paraspace', C.world, find('PARASPACE', 1300), { aliases: ['Dimensional Shear Event', 'DSE', 'DSEs', 'PIP flares', 'PIPs', 'bobbers', 'Guide Anchor'] });
add('cascade-engine', 'The Cascade Engine', C.world, find('The Cascade Engine', 1400), { aliases: ['Cascade Engine', 'Cascade Engines', 'Sig'] });
add('kingdom-of-the-crown', 'The Kingdom of the Crown', C.world, find('HUMANITY AND THE KINGDOM', 2900), { end: find('CHARTERED COMPANIES', 3300), aliases: ['Lord Regent', 'High Council', 'Bright Council', 'Ausrameistis'] });
add('chartered-companies', 'Chartered Companies', C.world, find('CHARTERED COMPANIES', 3300), { end: find('TECHNOLOGY AND WARFARE', 3900), aliases: ['Chartered Companies', 'Verloren Corporation'] });
add('technology-and-warfare', 'Technology and Warfare', C.world, find('TECHNOLOGY AND WARFARE', 3900), { end: find('BALLISTICS IN SPACE', 4000) });
add('ballistics-in-space', 'Ballistics in Space', C.world, find('Weapons', 4070), { end: find('Armor', 4300), aliases: ['GWE', 'relativity weapon', 'relativity weapons', 'Quasar Core Lance'] });
add('whipple-system', 'The Whipple System', C.world, find('Humanity and the Whipple System', 4300), { end: find('The Nephilim and Regrowth', 4500), aliases: ['Whipple System', 'Whipple tiles', 'Whipple'] });
add('nephilim-regrowth', 'Nephilim Regrowth', C.neph, find('The Nephilim and Regrowth', 4500), { end: find('The Kingdom Combat Frame', 4600) });
add('kingdom-combat-frame', 'The Kingdom Combat Frame', C.world, find('The Kingdom Combat Frame', 4600), { end: 5026, aliases: ['Combat Frame'] });

// ---------- Faith ----------
add('king-beyond-the-stars', 'The King Beyond the Stars', C.faith, find('1. The King Beyond the Stars', 880), { aliases: ['King Beyond the Stars', 'Crown Prince', 'The Return', 'Day of the Crown'], featured: true });
add('angels-and-paraspace', 'Angels and Paraspace', C.faith, find('2. Angels and Paraspace', 1000), { aliases: ['angels', 'Angels'] });
add('absolute-judgment', 'Nephilim Children and Absolute Judgment', C.faith, find('3. Nephilim Children', 1000));
add('gods-silence', 'God’s Silence Is Not Doubt', C.faith, find('4. God’s Silence', 1000));
add('women-civilizational-backbone', 'Women as the Civilizational Backbone', C.faith, find('5. Women', 1000));
add('synthetic-intelligences', 'Synthetic Intelligences', C.faith, find('6. Synthetic Intelligences', 1000), { aliases: ['Synthetic Intelligence', 'Synthetic Intelligences', 'SIs'] });
add('cosmology', 'Cosmology and Metaphysical Truth', C.faith, find('I. COSMOLOGY', 1100));
add('eschatology', 'Eschatology', C.faith, find('Eschatology', 1200), { aliases: ['Eschatology'] });

// ---------- Nephilim ----------
add('nephilim', 'The Nephilim', C.neph, find('THE NEPHILIM', 1700), { end: find('I. THE ACCUSER’S ARMORBEARERS', 1900), aliases: ['Nephilim', 'Renowned', 'the Renowned', 'Bashan', 'The Accuser'], featured: true });
add('armorbearers', 'The Accuser’s Armorbearers', C.neph, find('I. THE ACCUSER’S ARMORBEARERS', 1900), { aliases: ['Accuser’s Armorbearers', 'Armorbearers', 'Armorbearer'] });
add('mourners', 'Mourners: Nephilim Naval Classes', C.neph, find('II. NEPHILIM NAVAL', 2100), { aliases: ['Mourner', 'Mourners', 'Abaddon', 'Abaddons', 'Abaddon-class', 'hollow ships', 'Blight'], model: 'abaddon' });
add('nephilim-fighters', 'Nephilim Fighters', C.neph, find('III. NEPHILIM FIGHTER', 2400), { aliases: ['Talon'], model: 'talon' });
add('monstrosities', 'Monstrosity Classifications', C.neph, find('IV. Monstrosity', 2600), { aliases: ['monstrosities', 'abominations', 'Titans', 'Bone Spire', 'Bone Spires'] });
add('nephilim-arms-and-armor', 'Nephilim Arms and Armor', C.neph, find('V. Nephilim Arms', 2800), { aliases: ['Crystal Armor', 'Weaver Beam'] });
add('nephilim-plagues', 'Weaponized Plagues and Afflictions', C.neph, find('Nephilim Weaponized Plagues', 2800), { aliases: ['Pilgrim’s Fever', 'the Soot', 'Hullmilk', 'hullmilk', 'Geppetto’s Syndrome', 'The Rot'] });

// ---------- Navy ----------
const ships = [
  ['michael-class', 'Michael-class Dreadnought', 'MICHAEL-CLASS', ['Michael-class', 'Michael‑class', 'Michaels', 'Big Iron', 'White Raven', 'Devil May Cry', 'Headstone Engine', 'Wayward Scalpel', 'The Indomitable', 'Nevermore'], 'michael-class'],
  ['radiance-class', 'Radiance-class Battleship', 'RADIANCE-CLASS', ['Radiance-class', 'Radiance']],
  ['cathedral-class', 'Cathedral-class Heavy Line Cruiser', 'CATHEDRAL-CLASS', ['Cathedral-class', 'Cathedrals']],
  ['steeple-class', 'Steeple-class Strike Cruiser', 'STEEPLE-CLASS', ['Steeple-class', 'Steeples']],
  ['crusader-class', 'Crusader-class Light Escort', 'CRUSADER-CLASS', ['Crusader-class', 'Crusaders']],
  ['herald-class', 'Herald-class Strategic Relay', 'HERALD-CLASS', ['Herald-class']],
  ['choir-class', 'Choir-class and Observation Vessels', 'CHOIR-CLASS', ['Choir-class', 'Choir vessel', 'Choir ship', 'Choir', 'Gull-class', 'Gull pickets', 'Spotlight-class', 'Duet-class']],
  ['seraph-class', 'Seraph-class Starfighter Carrier', 'SERAPH-CLASS', ['Seraph-class', 'Seraphs', 'Seraph']],
  ['dominion-class', 'Dominion-class Ground Assault Transport', 'DOMINION-CLASS', ['Dominion-class']],
  ['legion-class', 'Legion-class Atmospheric Carrier', 'LEGION-CLASS', ['Legion-class']],
  ['basilica-class', 'Basilica-class Siege Deployment Vessel', 'BASILICA-CLASS', ['Basilica-class']],
  ['bread-class', 'Bread-class Logistics Lifter', 'BREAD-CLASS', ['Bread-class']],
  ['stretcher-class', 'Stretcher-class Medical Ship', 'STRETCHER-CLASS', ['Stretcher-class']],
  ['warden-class', 'Warden-class Paraspace Denial Vessel', 'WARDEN-CLASS', ['Warden-class', 'Warden', 'Wardens', 'denial field', 'denial fields']],
  ['lamplighter-class', 'Lamplighter-class Recovery Vessel', 'LAMPLIGHTER-CLASS', ['Lamplighter-class', 'Lamplighter']],
  ['scaffold-class', 'Scaffold-class Infrastructure Vessel', 'SCAFFOLD-CLASS', ['Scaffold-class']],
  ['winch-class', 'Winch-class Tugs', 'WINCH-CLASS', ['Winch-class']],
];
for (const [slug, title, h, aliases, model] of ships) add(slug, title, C.navy, find(h, 5000), { aliases, model, ship: true, ...(slug === 'crusader-class' ? { end: find('Heavy Warship Weaponry', 5000) } : {}) });
add('heavy-warship-weaponry', 'Heavy Warship Weaponry', C.navy, find('Heavy Warship Weaponry', 5000), { end: find('II. COMMUNICATIONS', 5800), aliases: ['Cascade Lenses', 'lens beam'] });
add('space-stations', 'Space Stations', C.navy, find('VI. SPACE STATION', 6200), { end: find('Notable Space Stations', 6600), aliases: ['Bastion', 'Bastions', 'Citadel', 'Citadels', 'Banner-class'] });
add('notable-installations', 'Notable Installations', C.navy, find('Notable Space Stations', 6600), { aliases: ['The Cogitatio', 'Bellum Uplink'] });
add('astrea-vulcanus', 'Astrea Vulcanus', C.navy, find('Astrea Vulcanus / The Unassailable', 6700), { aliases: ['Astrea Vulcanus', 'Astrea', 'Eye of God', 'the Unassailable System'], model: 'astrea-vulcanus', featured: true });
add('forges-and-arsenals', 'Forges, Foundries, Yards and Arsenals', C.navy, find('VII. Forges', 6700), { end: find('Astrea Vulcanus / The Unassailable', 6700), aliases: ['Dante Prime', 'Wayland', 'the Oven', 'Kronos Anchorage', 'star forge'] });
add('forges-and-arsenals-2', 'Star Forges and Foundries of the Kingdom', C.navy, find('Castor and Pollux', 6800), { end: find('VIII. Deployment Groups', 7100) });
add('deployment-groups', 'Deployment Groups', C.navy, find('VIII. Deployment Groups', 7100), { aliases: ['Credence Strike Fleet 7.8', 'strike fleet'] });
add('skeleton-fleet', 'Crewing and the Skeleton Fleet', C.navy, find('IX. Crewing', 7400), { aliases: ['Skeleton Fleet'] });

// ---------- Forces ----------
add('fighter-force', 'Humanity’s Fighter Force', C.forces, find('HUMANITY’S FIGHTER FORCE', 7400), { aliases: ['Rapier', 'Rapiers', 'starfighter', 'starfighters'], model: 'rapier' });
add('ranks-and-structure', 'Ranks and Structure', C.forces, find('HUMANITY’S SOLDIERS', 7700), { end: find('THE DIACONATE', 7900), aliases: ['The Rail'] });
add('diaconate', 'Death’s Diaconate', C.forces, find('THE DIACONATE', 7900), { end: find('The Crown Air Wing', 8500), aliases: ['Diaconate', 'Death’s Diaconate', 'Deacons', 'Deacon'], featured: true });
add('crown-air-wing', 'The Crown Air Wing and the Bones', C.forces, find('The Crown Air Wing', 8500), { end: L.length + 1, aliases: ['Crown Air Wing', 'the Bones', 'The Bones', 'Bones Squadron', 'Runner', 'Virgil'], model: 'rapier', featured: true });

// ---------- Chronicle: eras (shallow) and events ----------
const eras = [
  ['era-i', 'Era I: Paraspace, Unification, and the Kingdom', 'Era I', '3318–5702'],
  ['era-ii', 'Era II: First Contact and the Stretch Burns', 'Era II', '5702–c. 5720'],
  ['era-iii', 'Era III: Learning to Bleed', 'Era III', 'c. 5720–6798'],
  ['era-iv', 'Era IV: Astrea Vulcanus and the Piston Campaign', 'Era IV', '6798–9354'],
  ['era-v', 'Era V: Pendulum', 'Era V', '9354–11000'],
  ['era-vi', 'Era VI: Encirclement', 'Era VI', '11000–c. 11892'],
  ['era-vii', 'Era VII: The Final Crusade', 'Era VII', '11900s'],
  ['era-viii', 'Era VIII: Eschaton', 'Era VIII', '12000'],
];
for (const [slug, title, h, span] of eras) add(slug, title, C.chron, find(h, 400), { shallow: true, era: h, span, isEra: true });

const events = [
  ['starship-adagio', 'The Starship Adagio', 'Era I', ['Adagio', 'Clara']],
  ['last-stand-of-dead-ahead', 'The Last Stand of Dead Ahead', 'Era II', ['Dead Ahead', 'Andronicus Corridor']],
  ['last-light-of-fraiser-station', 'The Last Light of Fraiser Station', 'Era II', ['Fraiser Station']],
  ['operation-upriver', 'Major Operation: Operation Upriver', 'Era III', ['Operation Upriver', 'Upriver']],
  ['patient-zero', 'Patient Zero Catastrophe', 'Era III', ['Patient Zero']],
  ['desperation-wars', 'The Desperation Wars', 'Era III', ['Desperation Wars']],
  ['glass-rain', 'The Glass Rain', 'Era III', ['Glass Rain']],
  ['stand-at-the-core-approaches', 'The Stand at the Core Approaches', 'Era III', ['Core Approaches']],
  ['assault-on-astrea-vulcanus', 'Assault on Astrea Vulcanus', 'Era IV', ['Assault on Astrea Vulcanus']],
  ['scramble-for-the-seats', 'The Scramble for the Seats', 'Era IV', []],
  ['piston-campaign', 'Operation: The Piston Campaign', 'Era IV', ['Piston Campaign', 'the Piston']],
  ['return-of-the-six', 'The Return of the Six', 'Era IV', ['Return of the Six']],
  ['first-hollow-ship', 'The First Hollow Ship', 'Era IV', []],
  ['first-nursery-falls', 'The First Nursery Falls', 'Era IV', []],
  ['taking-the-fight-vertical', 'Taking the Fight Vertical', 'Era IV', []],
  ['operation-pendulum', 'Operation: Operation Pendulum', 'Era V', ['Operation Pendulum', 'Pendulum']],
  ['the-bones-9354', 'The Bones (9354)', 'Era V', ['Blackbird'], 'The Bones against Blackbird'],
  ['return-to-dead-ahead', 'The Return to Dead Ahead', 'Era V', []],
  ['silent-choir', 'The Silent Choir of Hannah’s Cry', 'Era V', ['Hannah’s Cry']],
  ['attack-of-the-dead-men', 'Attack of the Dead Men', 'Era V', ['Grenwald']],
  ['pyre-of-souls', 'The Pyre of Souls', 'Era V', ['Pyre of Souls']],
  ['gulls-of-the-red-oculus', 'Gulls of the Red Oculus', 'Era V', ['Red Oculus']],
  ['operation-starblight', 'Operation: Operation Starblight', 'Era VI', ['Operation Starblight', 'Starblight']],
  ['nine-day-siege', 'The Nine Day Siege of The Wheel', 'Era VI', ['The Wheel']],
  ['knights-of-the-staff', 'The Knights of the Staff', 'Era VI', ['Knights of the Staff']],
  ['drowned-fleet', 'The Drowned Fleet', 'Era VI', ['Drowned Fleet']],
  ['blacksmith-campaign', 'Operation: The Blacksmith Campaign', 'Era VI', ['Blacksmith Campaign']],
  ['operation-choking-serpent', 'Operation: Operation Choking Serpent', 'Era VII', ['Operation Choking Serpent', 'Choking Serpent']],
  ['angels-of-the-third-burn', 'The Angels of the Third Burn', 'Era VII', []],
  ['last-sortie-of-the-bones', 'The Last Sortie of the Bones', 'Era VII', []],
  ['operation-rip-and-tear', 'Operation: Operation Rip and Tear', 'Era VII', ['Operation Rip and Tear', 'Rip and Tear']],
  ['black-glass-march', 'The Black Glass March', 'Era VII', ['Black Glass March']],
  ['sermon-on-the-spine', 'The Sermon on the Spine', 'Era VII', ['Sermon on the Spine']],
];
for (const [slug, h, era, aliases, rename] of events) {
  const st = find(h, 400);
  const raw = L[st - 1].replace(/^#+\s*/, '').replace(/\*/g, '');
  const pm = /\(([^)]*)\)\s*$/.exec(raw);
  let title = raw.replace(/\s*\([^)]*\)\s*$/, '').replace(/^(Major )?Operation:\s*/, '').trim();
  if (rename) title = rename;
  const info = {};
  if (pm) {
    const parts = pm[1].split(',').map(s => s.trim());
    const date = parts.filter(p => /\d/.test(p)).join(', ');
    const place = parts.filter(p => !/\d/.test(p)).join(', ');
    if (place && !/Phase|within|late|early/i.test(place)) info.Location = place; else if (place) info.Phase = place;
    if (date) info.Date = date;
  }
  info.Era = era;
  add(slug, title, C.chron, st, { era, aliases: rename ? aliases : [title, ...aliases], info, isEvent: true });
}

// ---------- Write ----------
fs.mkdirSync(out, { recursive: true });
const yq = s => JSON.stringify(s);
// Reading order: chronicle by era then event; everything else as authored.
const eraIdx = Object.fromEntries(eras.map((e, i) => [e[2], i]));
A.forEach((a, i) => { a.order = a.cat === C.chron ? 1000 + eraIdx[a.era] * 50 + (a.isEra ? 0 : 1 + events.findIndex(e => e[0] === a.slug)) : i; });
for (const a of A) {
  let body = clean(a.sl.body, a.sl.lv);
  const info = { ...(a.info || {}) };
  if (a.ship) { // lift the spec lines into the infobox
    body = body.replace(/^\*\*(Motto|Role|Length|Rarity|Relativity Weapons|Sig Weapons|Size|Crew)\s*:?\s*\*\*\s*:?\s*(.+)$/gm, (_, k, v) => { info[k] = v.replace(/\*+/g, '').trim(); return ''; });
    body = body.replace(/\n{3,}/g, '\n\n').trim();
  }
  if (a.isEra) {
    info.Span = a.span;
    const kids = events.filter(e => e[2] === a.era).map(e => e[0]);
    a.children = kids;
  }
  // whole-line bold labels become sub-headings (gives articles a real outline)
  body = body.replace(/^(?:- )?\*\*([^*\n]{2,70}?)\*\*:?\s*$/gm, (_, t) => '### ' + t.replace(/:$/, '').trim());
  const plain = body.replace(/^#.*$/gm, '').replace(/[*_|>`]/g, '').replace(/^\s*[-\d.]+\s+/gm, '').replace(/\s+/g, ' ').trim();
  const def = /### Definition\s*\n+([^\n#]+)/.exec(body);
  let summary = def ? def[1].replace(/[*_]/g, '') : plain.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ');
  if (summary.length > 260) summary = summary.slice(0, 257).replace(/\s+\S*$/, '') + '…';
  const OVR = { diaconate: 'Death’s Diaconate is the highest expression of human martial discipline: knights under vow, ascetic and human in body and soul, deployed when failure is unacceptable, above all against Armorbearers.' };
  if (OVR[a.slug]) summary = OVR[a.slug];
  const fm = ['---', `title: ${yq(a.title.replace(/\*/g, ''))}`, `category: ${yq(a.cat)}`, `summary: ${yq(summary)}`];
  fm.push(`order: ${a.order}`);
  // Spoiler-light public set: late eras, the ending and key reveals stay in the private bible.
  const PRIVATE = new Set(['overview', 'eschatology', 'absolute-judgment', 'armorbearers', 'crown-air-wing']);
  const lateEra = ['Era V', 'Era VI', 'Era VII', 'Era VIII'].includes(a.era);
  fm.push(`visibility: ${PRIVATE.has(a.slug) || lateEra ? '"private"' : '"public"'}`);
  if (a.era) fm.push(`era: ${yq(a.era)}`);
  if (a.model) fm.push(`model: ${yq(a.model)}`);
  if (a.featured) fm.push('featured: true');
  if (a.aliases?.length) fm.push(`aliases: ${yq(a.aliases)}`);
  if (a.children?.length) fm.push(`children: ${yq(a.children)}`);
  if (Object.keys(info).length) fm.push(`infobox: ${yq(info)}`);
  fm.push('source: "The Final Crusade worldbuilding document"', '---', '');
  fs.writeFileSync(path.join(out, a.slug + '.md'), fm.join('\n') + body + '\n');
}
console.log('wrote', A.length, 'articles');
