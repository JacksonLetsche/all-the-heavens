// Drives a baked ship rig: channel values -> node transforms (tracks), morph-target
// weights, variant meshes (for parts whose geometry changes) and effect materials.
import * as THREE from 'three';

const sortNum = (a, b) => a - b;
// Find samples a <= u <= b among values (rest 0 included) and the blend factor.
function bracket(values, u) {
  const vs = [...new Set([0, ...values])].sort(sortNum);
  if (u <= vs[0]) return [vs[0], vs[0], 0];
  if (u >= vs[vs.length - 1]) return [vs[vs.length - 1], vs[vs.length - 1], 0];
  for (let i = 0; i < vs.length - 1; i++) if (u >= vs[i] && u <= vs[i + 1]) return [vs[i], vs[i + 1], (u - vs[i]) / (vs[i + 1] - vs[i] || 1)];
  return [0, 0, 0];
}
const kname = (c, v) => `${c}=${+v}`;

export class Rig {
  constructor(model, rig, fx) {
    this.model = model; this.rig = rig; this.values = {}; this.systems = {}; this.fx = fx || {}; this.t = 0;
    for (const ch of rig.channels) this.values[ch.id] = ch.rest || 0;
    // Index named nodes. Unnamed descendants hold the actual mesh primitives.
    this.nodes = {};
    model.traverse(o => { const k = o.userData.key; if (k && !(k in this.nodes)) this.nodes[k] = o; });
    this.prims = k => { const out = [], n = this.nodes[k]; if (!n) return out; const walk = o => { if (o.isMesh) out.push(o); for (const c of o.children) if (!c.userData.key) walk(c); }; walk(n); return out; };
    // Tracks
    const m4 = new THREE.Matrix4();
    const dec = arr => { const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m4.fromArray(arr).decompose(p, q, s); return { p, q, s }; };
    this.tracks = [];
    for (const [cid, nodes] of Object.entries(rig.tracks || {})) for (const [nm, tr] of Object.entries(nodes)) {
      const n = this.nodes[nm]; if (!n) continue;
      n.userData.home ??= { p: n.position.clone(), q: n.quaternion.clone(), s: n.scale.clone() };
      const rest = dec(tr.rest), samples = new Map(tr.samples.map(([v, m]) => [v, dec(m)]));
      samples.set(0, rest);
      this.tracks.push({ cid, n, rest, samples, values: tr.samples.map(s => s[0]) });
    }
    this.tracked = [...new Set(this.tracks.map(t => t.n))];
    // Morphs
    this.morphs = Object.entries(rig.morphs || {}).map(([nm, keys]) => ({ nm, keys, prims: this.prims(nm).filter(p => p.morphTargetDictionary), byCh: keys.reduce((a, k) => { const [c, v] = k.split('='); (a[c] ||= []).push(+v); return a; }, {}) }));
    // Variants
    this.variants = Object.entries(rig.variants || {}).map(([nm, groups]) => ({ nm, base: this.prims(nm), groups: groups.map(g => ({ ...g, prims: g.node ? this.prims(g.node) : [] })) }));
    for (const v of this.variants) for (const g of v.groups) for (const p of g.prims) p.visible = false;
    this.fx.init?.(this);
  }
  set(id, u) { this.values[id] = u; }
  get(id) { return this.values[id] || 0; }
  system(id) { return this.systems[id] !== false; }
  update(dt = 0) {
    this.t += dt;
    const V = this.values, sysOf = this.fx.systemOf || (() => null);
    // Tracks
    const acc = new Map();
    for (const n of this.tracked) acc.set(n, { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(1, 1, 1) });
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), qi = new THREE.Quaternion();
    for (const t of this.tracks) {
      const [a, b, f] = bracket(t.values, V[t.cid] || 0), A = t.samples.get(a), B = t.samples.get(b), o = acc.get(t.n);
      p.lerpVectors(A.p, B.p, f).sub(t.rest.p); o.p.add(p);
      q.slerpQuaternions(A.q, B.q, f); qi.copy(t.rest.q).invert(); o.q.multiply(qi.multiply(q));
      s.lerpVectors(A.s, B.s, f).divide(t.rest.s); o.s.multiply(s);
    }
    for (const [n, o] of acc) { const h = n.userData.home; n.position.copy(h.p).add(o.p); n.quaternion.copy(h.q).multiply(o.q); n.scale.copy(h.s).multiply(o.s); }
    // Morphs on base meshes
    for (const m of this.morphs) {
      const w = {}, on = this.system(sysOf(m.nm, 'morph'));
      if (on) for (const [c, vals] of Object.entries(m.byCh)) {
        const u = V[c] || 0; if (!u) continue;
        const [a, b, f] = bracket(vals, u);
        if (a) w[kname(c, a)] = (w[kname(c, a)] || 0) + (1 - f);
        if (b) w[kname(c, b)] = (w[kname(c, b)] || 0) + f;
      }
      for (const pr of m.prims) { const inf = pr.morphTargetInfluences; inf.fill(0); for (const [k, x] of Object.entries(w)) { const i = pr.morphTargetDictionary[k]; if (i !== undefined) inf[i] = x; } }
    }
    // Variants
    for (const v of this.variants) {
      let best = null;
      if (this.system(sysOf(v.nm, 'variant'))) for (const g of v.groups) for (const [c, sv] of g.states) {
        const u = V[c] || 0; if (!u || Math.sign(u) !== Math.sign(sv)) continue;
        const same = v.groups.flatMap(G => G.states.filter(st => st[0] === c && Math.sign(st[1]) === Math.sign(u)).map(st => Math.abs(st[1])));
        const lo = Math.min(...same), hi = Math.max(...same), score = Math.abs(u) / hi;
        if (Math.abs(u) < lo * 0.45) continue;
        if (!best || score > best.score) best = { c, score };
      }
      for (const pr of v.base) pr.visible = !best;
      for (const g of v.groups) for (const pr of g.prims) pr.visible = false;
      if (!best) continue;
      const u = V[best.c], sg = Math.sign(u);
      const states = v.groups.flatMap(g => g.states.filter(st => st[0] === best.c && Math.sign(st[1]) === sg).map(st => ({ g, v: Math.abs(st[1]), key: st[2] }))).sort((x, y) => x.v - y.v);
      let A = states[0], B = states[0], f = 0;
      for (let i = 0; i < states.length - 1; i++) if (Math.abs(u) >= states[i].v && Math.abs(u) <= states[i + 1].v) { A = states[i]; B = states[i + 1]; f = (Math.abs(u) - A.v) / (B.v - A.v); }
      if (Math.abs(u) > states[states.length - 1].v) A = B = states[states.length - 1];
      if (A.g !== B.g) { A = B = f < 0.5 ? A : B; f = 0; }
      const g = A.g; if (!g.node) continue;
      const w = {};
      if (A.key) w[A.key] = (w[A.key] || 0) + (1 - f);
      if (B.key) w[B.key] = (w[B.key] || 0) + f;
      for (const [cc, cv, key] of g.ctx || []) {
        const base = cc.split('@')[0], uu = V[base] || 0;
        if (!uu || Math.sign(uu) !== Math.sign(cv) || !this.system(sysOf(v.nm, 'ctx'))) continue;
        w[key] = Math.min(1, Math.abs(uu) / Math.abs(cv));
      }
      for (const pr of g.prims) {
        pr.visible = true;
        if (pr.morphTargetInfluences) { pr.morphTargetInfluences.fill(0); for (const [k, x] of Object.entries(w)) { const i = pr.morphTargetDictionary[k]; if (i !== undefined) pr.morphTargetInfluences[i] = x; } }
      }
    }
    this.fx.update?.(this, dt);
  }
  // Smoothly move a channel to a value over `dur` seconds.
  tween(id, to, dur = 1.5) { this.tweens ||= {}; this.tweens[id] = { from: this.get(id), to, t: 0, dur }; }
  step(dt) {
    for (const [id, tw] of Object.entries(this.tweens || {})) {
      tw.t = Math.min(tw.dur, tw.t + dt); const k = tw.t / tw.dur, e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      this.values[id] = tw.from + (tw.to - tw.from) * e; this.onTween?.(id, this.values[id]);
      if (tw.t >= tw.dur) delete this.tweens[id];
    }
    this.update(dt);
  }
}

// ---- effects
const glowMat = (rgb, k = 2.4) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb).multiplyScalar(k), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
function perObjectMats(rig, test, make) {
  const out = [];
  rig.model.traverse(o => { if (o.isMesh && [].concat(o.material).some(m => test(m.name))) { o.material = Array.isArray(o.material) ? o.material.map(x => test(x.name) ? make(x) : x) : make(o.material); out.push(o); } });
  return out;
}
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const named = (o) => { let n = o; while (n && !n.userData.key) n = n.parent; return n?.userData.key || ''; };

export const FX = {
  talon: {
    systemOf(nm, kind) {
      if (/^RCS_/.test(nm)) return 'rcs';
      if (/ExhaustThroat/.test(nm)) return kind === 'variant' ? null : 'vector';
      return 'surfaces';
    },
    init(rig) {
      const lime = [0.88, 1.0, 0.0];
      this.plumes = perObjectMats(rig, n => /^M_(EX|RCS)_Plume/.test(n), m => Object.assign(glowMat(lime, 1.05), { name: m.name, opacity: 0.5 }));
      this.core = [];
      rig.model.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (m.name === 'M_EX_Core' || m.name === 'M_FC_Exhaust') { m.emissive?.setRGB(...lime); this.core.push(m); } }); });
    },
    update(rig) {
      const thr = rig.get('throttle');
      for (const m of this.core) m.emissiveIntensity = 0.4 + 3.5 * thr;
    },
  },
  rapier: {
    systemOf() { return null; },
    init(rig) {
      const blue = [0.62, 0.82, 1.0];
      this.rcs = perObjectMats(rig, n => /^RCS_(Plume|Flare)/.test(n), m => glowMat(blue, 1.3));
      this.vtol = perObjectMats(rig, n => /^VTOL_(Plume|Flare)/.test(n), m => glowMat([0.55, 0.72, 1.0], 0.8));
      this.guns = perObjectMats(rig, n => /^FX_Gun/.test(n), m => glowMat(m.name === 'FX_Gun_Vapour' ? [0.7, 0.7, 0.75] : [1.0, 0.8, 0.45], m.name === 'FX_Gun_Vapour' ? 0.6 : 2.6));
      for (const o of [...this.rcs, ...this.vtol, ...this.guns]) { o.userData.port = named(o).replace(/^FX_(RCS|VTOL)_(Flare_)?/, ''); o.visible = false; }
      this.glow = []; this.lights = [];
      rig.model.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => {
        if (m.name === 'R_Engine_Glow') { m.emissive.setRGB(1, 0.35, 0.1); this.glow.push(m); }
        if (/^LT_(Red|Green|White|Beacon)$/.test(m.name)) { const c = { LT_Red: [1, 0.05, 0.04], LT_Green: [0.1, 1, 0.3], LT_White: [1, 1, 1], LT_Beacon: [1, 0.1, 0.05] }[m.name]; m.emissive.setRGB(...c); m.userData.kind = m.name; this.lights.push(m); }
      }); });
    },
    // Which RCS ports fire for a stick input (exhaust opposes the wanted force).
    fire(port, P, R, Y) {
      const on = (cond, x) => (cond ? Math.abs(x) : 0);
      const [zone, a, b] = port.split('_');
      let f = 0;
      if (zone === 'Front') {
        if (b === 'Down') f = Math.max(on(P > 0, P), on(a === 'L' ? R > 0 : R < 0, R));
        if (b === 'Up') f = Math.max(on(P < 0, P), on(a === 'L' ? R < 0 : R > 0, R));
        if (b === 'Out') f = on(a === 'L' ? Y > 0 : Y < 0, Y);
      } else if (zone === 'Rear') {
        if (b === 'Up') f = Math.max(on(P > 0, P), on(a === 'L' ? R < 0 : R > 0, R));
        if (b === 'Down') f = Math.max(on(P < 0, P), on(a === 'L' ? R > 0 : R < 0, R));
      } else if (zone === 'Fin') {
        if (b === 'Out') f = on(a.endsWith('R') ? Y > 0 : Y < 0, Y);
        if (b === 'In') f = on((a === 'UR' || a === 'LL') ? R > 0 : R < 0, R);
      }
      return f;
    },
    update(rig) {
      const t = rig.t, thr = rig.get('throttle'), ab = rig.get('afterburner');
      for (const m of this.glow) m.emissiveIntensity = 0.15 + 2.5 * thr + 4 * ab;
      const armed = smooth(0.85, 1, rig.get('rcsdoors')), P = rig.get('pitch'), R = rig.get('roll'), Y = rig.get('yaw');
      for (const o of this.rcs) { const f = armed * Math.min(1, this.fire(o.userData.port, P, R, Y) * 1.6); o.material.opacity = f * (0.85 + 0.15 * Math.sin(t * 60 + o.id)); o.visible = f > 0.02; }
      const lift = smooth(0.9, 1, rig.get('vtol')) * (0.4 + 0.6 * rig.get('vtolthrust'));
      for (const o of this.vtol) { o.material.opacity = 0.55 * lift * (0.9 + 0.1 * Math.sin(t * 50 + o.id)); o.visible = lift > 0.02; }
      const g = rig.get('guns');
      for (const o of this.guns) { const k = g ? (Math.sin(t * 90 + o.id) > -0.2 ? 1 : 0.15) : 0; o.material.opacity = k * (o.material.blending === THREE.AdditiveBlending ? 1 : 0.5); o.visible = !!g; }
      const L = rig.get('lights');
      for (const m of this.lights) {
        let k = L;
        if (m.userData.kind === 'LT_White') k *= (t % 1.2) < 0.08 ? 1 : 0;
        if (m.userData.kind === 'LT_Beacon') k *= 0.5 + 0.5 * Math.sin(t * 4);
        m.emissiveIntensity = 3 * k;
      }
    },
  },
};
