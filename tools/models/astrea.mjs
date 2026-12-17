// Astrea Vulcanus: a Wolf-Rayet star in a Dyson Ring Suite, wrapped in an MHD
// lattice and a tiered, lantern-like superstructure, pointed above, engines below.
import * as THREE from 'three';
import { M, mesh, merge, rng } from './kit.mjs';

export function build() {
  const R = rng(11), g = new THREE.Group(); g.name = 'Astrea Vulcanus';
  const star = M.star(), ring = M.ring(), hull = M.hull(), dark = M.hullDark(), win = M.windows(), eng = M.engine(), bone = M.bone();
  g.add(mesh(new THREE.IcosahedronGeometry(0.9, 3), star, 'Wolf-Rayet star'));
  // Dyson Ring Suite
  const rs = [];
  [[1.5, 0.3, 0.2], [1.75, -0.5, 0.9], [2.0, 1.1, -0.4], [2.25, 0.1, 1.6], [2.5, -1.2, 0.3]].forEach(([r, a, b]) => rs.push(mesh(new THREE.TorusGeometry(r, 0.025, 6, 96), ring, '', [0, 0, 0], [a, b, 0])));
  g.add(merge(rs, ring, 'Dyson Ring Suite'));
  // MHD sphere lattice
  const lat = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(3.0, 2));
  const ls = new THREE.LineSegments(lat, new THREE.LineBasicMaterial({ name: 'MHD lattice', color: 0x9fdcf0 })); ls.name = 'MHD Sphere'; g.add(ls);
  // Tiered superstructure: lathe bands, open at the equator to show the lantern
  const bands = [
    [[3.3, -1.2], [3.7, -1.7], [3.6, -2.6], [3.0, -3.4], [2.2, -4.0], [1.4, -4.4]],
    [[3.3, 1.2], [3.7, 1.8], [3.4, 2.8], [2.6, 3.7], [1.6, 4.6], [0.8, 5.6], [0.25, 6.6]],
  ];
  bands.forEach((b, i) => {
    const pts = b.map(([x, y]) => new THREE.Vector2(x, y));
    const lg = new THREE.LatheGeometry(pts, 48); g.add(mesh(lg, i ? hull : dark, i ? 'Upper galleries' : 'Lower foundry decks'));
  });
  // Gallery windows: rings of small lit panels
  const wins = [];
  for (const [y, r] of [[-1.6, 3.72], [-2.4, 3.65], [-3.2, 3.15], [1.7, 3.72], [2.4, 3.6], [3.2, 3.0], [4.1, 2.15]]) for (let i = 0; i < 64; i++) if (R() > 0.3) {
    const a = i / 64 * Math.PI * 2; wins.push(mesh(new THREE.BoxGeometry(0.12, 0.05, 0.02), win, '', [Math.cos(a) * r, y, Math.sin(a) * r], [0, -a + Math.PI / 2, 0]));
  }
  g.add(merge(wins, win, 'Gallery lights'));
  // Spire and lighthouse (Eye of God emplacement)
  g.add(mesh(new THREE.ConeGeometry(0.22, 2.2, 8), bone, 'Spire', [0, 7.6, 0]));
  g.add(mesh(new THREE.SphereGeometry(0.2, 16, 12), eng, 'Eye of God', [0, 6.75, 0]));
  // Sweeping buttresses to dock clusters
  const bt = [], docks = [];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + 0.3, c = Math.cos(a), s = Math.sin(a);
    const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(c * 3.4, 1.4, s * 3.4), new THREE.Vector3(c * 5.2, 1.2, s * 5.2), new THREE.Vector3(c * 5.8, -0.6, s * 5.8), new THREE.Vector3(c * 4.9, -1.8, s * 4.9));
    bt.push(mesh(new THREE.TubeGeometry(curve, 24, 0.09, 6), hull));
    for (let k = 0; k < 3; k++) docks.push(mesh(new THREE.BoxGeometry(0.5, 0.18, 1.3), hull, '', [c * (5.2 + k * 0.15), -0.2 - k * 0.45, s * (5.2 + k * 0.15)], [0, -a, 0]));
  }
  g.add(merge(bt, hull, 'Buttresses'));
  g.add(merge(docks, dark, 'Dock clusters'));
  // Great engines below
  const en = [], gl = [];
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4; en.push(mesh(new THREE.CylinderGeometry(0.45, 0.6, 1.4, 16), dark, '', [Math.cos(a) * 1.1, -5.0, Math.sin(a) * 1.1])); gl.push(mesh(new THREE.CircleGeometry(0.55, 20), eng, '', [Math.cos(a) * 1.1, -5.71, Math.sin(a) * 1.1], [Math.PI / 2, 0, 0])); }
  g.add(merge(en, dark, 'Great engines'));
  g.add(merge(gl, eng, 'Engine glow'));
  return g;
}
export const hotspots = [
  { label: 'The star', text: 'A compact Wolf-Rayet star at the heart of the structure, about 1.2 million Suns.', p: [0, 0.95, 0], link: 'astrea-vulcanus' },
  { label: 'Dyson Ring Suite', text: 'Rotating concentric rings from 3 stellar radii out, among the most beautiful sights in human space.', p: [2.3, 0.4, 0.6], link: 'astrea-vulcanus' },
  { label: 'Eye of God', text: 'Fired from a lighthouse-like structure near the peak; no known defense can block it.', p: [0, 6.75, 0.25], link: 'astrea-vulcanus' },
  { label: 'Inner Galleries', text: 'Home to 3 trillion people, and the seat of the High Council.', p: [3.0, 3.2, 0.8], link: 'kingdom-of-the-crown' },
];
