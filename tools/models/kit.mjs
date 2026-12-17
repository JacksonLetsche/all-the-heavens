// Small modelling kit for the starter models: seeded noise, lofts, and the
// brand's material set. Geometry only; no textures, so it exports cleanly.
import * as THREE from 'three';

export function rng(seed = 1) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// Loft a closed cross-section (array of [x,y]) along z. `rings` is [{z, sx, sy, dx, dy}].
export function loft(section, rings, { capStart = true, capEnd = true } = {}) {
  const n = section.length, pos = [], idx = [];
  for (const r of rings) for (const [x, y] of section) pos.push(x * r.sx + (r.dx || 0), y * r.sy + (r.dy || 0), r.z);
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) {
    const a = i * n + j, b = i * n + (j + 1) % n, c = (i + 1) * n + j, d = (i + 1) * n + (j + 1) % n;
    idx.push(a, c, b, b, c, d);
  }
  const cap = (ri, flip) => {
    const r = rings[ri]; const ci = pos.length / 3;
    pos.push(r.dx || 0, r.dy || 0, r.z);
    for (let j = 0; j < n; j++) { const a = ri * n + j, b = ri * n + (j + 1) % n; flip ? idx.push(ci, a, b) : idx.push(ci, b, a); }
  };
  if (capStart) cap(0, false);
  if (capEnd) cap(rings.length - 1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  const ng = g.toNonIndexed(); ng.computeVertexNormals();
  return ng;
}

export const poly = (k, rx = 1, ry = 1, rot = 0) => Array.from({ length: k }, (_, i) => { const a = rot + i / k * Math.PI * 2; return [Math.cos(a) * rx, Math.sin(a) * ry]; });

// Brand material set (PBR, glTF-compatible).
export const M = {
  hull: () => new THREE.MeshStandardMaterial({ name: 'Hull steel', color: 0x6a6f78, metalness: 0.8, roughness: 0.4, flatShading: true }),
  hullDark: () => new THREE.MeshStandardMaterial({ name: 'Hull shadow', color: 0x2c2f35, metalness: 0.8, roughness: 0.55, flatShading: true }),
  bone: () => new THREE.MeshStandardMaterial({ name: 'Bone white', color: 0xd6d0c2, metalness: 0.5, roughness: 0.38, flatShading: true }),
  thorn: () => new THREE.MeshStandardMaterial({ name: 'Thorn red', color: 0x7e1219, metalness: 0.7, roughness: 0.3, flatShading: true }),
  gold: () => new THREE.MeshStandardMaterial({ name: 'Crown gold', color: 0xa8843c, metalness: 0.9, roughness: 0.5 }),
  glass: () => new THREE.MeshStandardMaterial({ name: 'Canopy glass', color: 0x0d1418, metalness: 0.2, roughness: 0.05 }),
  engine: () => new THREE.MeshStandardMaterial({ name: 'Drive glow', color: 0x9fdcf0, emissive: 0x9fdcf0, emissiveIntensity: 4 }),
  windows: () => new THREE.MeshStandardMaterial({ name: 'Gallery light', color: 0xf3d9a4, emissive: 0xf3c98a, emissiveIntensity: 2.2 }),
  star: () => new THREE.MeshStandardMaterial({ name: 'Wolf-Rayet core', color: 0xffffff, emissive: 0xdff1ff, emissiveIntensity: 6 }),
  ring: () => new THREE.MeshStandardMaterial({ name: 'Dyson ring', color: 0xd7c08a, emissive: 0xf0c977, emissiveIntensity: 0.9, metalness: 0.9, roughness: 0.3 }),
  flesh: () => new THREE.MeshStandardMaterial({ name: 'Mourner flesh', color: 0x3a2a2a, metalness: 0.1, roughness: 0.75, flatShading: true }),
  ivory: () => new THREE.MeshStandardMaterial({ name: 'Grown bone', color: 0xb9ad94, metalness: 0.05, roughness: 0.6, flatShading: true }),
  crystal: () => new THREE.MeshStandardMaterial({ name: 'Crystal armor', color: 0x14101a, metalness: 0.9, roughness: 0.08, flatShading: true }),
  maw: () => new THREE.MeshStandardMaterial({ name: 'Quasar lance', color: 0xff4a3a, emissive: 0xff3b2b, emissiveIntensity: 5 }),
};

export function mesh(geo, mat, name, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, mat); m.name = name || '';
  m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); return m;
}

// Merge many meshes sharing one material into one (keeps draw calls and file size low).
export function merge(meshes, mat, name) {
  const geos = meshes.map(m => { m.updateMatrix(); const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()); g.applyMatrix4(m.matrix); for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); if (!g.attributes.normal) g.computeVertexNormals(); return g; });
  let count = 0; for (const g of geos) count += g.attributes.position.count;
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3); let o = 0;
  for (const g of geos) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  const m = new THREE.Mesh(g, mat); m.name = name; return m;
}
