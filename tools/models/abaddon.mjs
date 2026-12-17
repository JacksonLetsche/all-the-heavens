// Abaddon-class: a Mourner grown to titanic size, then surgically armored and
// wired. Ribbed living hull, grown-bone ribs, black crystal armor, a Quasar Core Lance.
import * as THREE from 'three';
import { loft, poly, M, mesh, merge, rng } from './kit.mjs';

export function build() {
  const R = rng(3), g = new THREE.Group(); g.name = 'Abaddon-class';
  const flesh = M.flesh(), ivory = M.ivory(), crys = M.crystal(), maw = M.maw();
  const sec = poly(14, 1, 0.8);
  const rings = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, z = -9 + t * 18;
    const swell = Math.sin(Math.PI * Math.pow(t, 0.8)) * 1.5 + 0.25;
    const rib = 1 + (i % 2 ? 0.07 : -0.04);
    rings.push({ z, sx: swell * rib * (t > 0.92 ? 0.85 : 1), sy: swell * 0.8 * rib, dy: Math.sin(t * 5) * 0.12 });
  }
  const body = loft(sec, rings);
  // organic noise
  const p = body.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = Math.sin(z * 2.1 + x * 3) * Math.cos(y * 2.7 + z) * 0.06; p.setXYZ(i, x * (1 + n), y * (1 + n), z); }
  body.computeVertexNormals();
  g.add(mesh(body, flesh, 'Living hull'));
  // Grown-bone ribs arching over the back
  const ribs = [];
  for (let z = -6.5; z <= 5.5; z += 1.1) {
    const t = (z + 9) / 18, sw = Math.sin(Math.PI * Math.pow(t, 0.8)) * 1.5 + 0.25;
    const tor = new THREE.TorusGeometry(sw * 1.08, 0.07 + R() * 0.04, 5, 18, Math.PI * 1.15);
    ribs.push(mesh(tor, ivory, '', [0, 0, z], [0, 0, -0.07 + (R() - 0.5) * 0.1]));
  }
  g.add(merge(ribs, ivory, 'Bone ribs'));
  // Crystal armor shards
  const sh = [];
  for (let i = 0; i < 90; i++) {
    const z = -8 + R() * 15, t = (z + 9) / 18, sw = Math.sin(Math.PI * Math.pow(t, 0.8)) * 1.5 + 0.25;
    const a = R() * Math.PI * 1.3 - 0.15, len = 0.4 + R() * 1.2;
    const geo = new THREE.OctahedronGeometry(0.18 + R() * 0.15, 0); geo.scale(0.6, len * 2, 0.6);
    const m = mesh(geo, crys, '', [Math.cos(a) * sw * 0.95, Math.sin(a) * sw * 0.8, z]);
    m.lookAt(new THREE.Vector3(Math.cos(a) * 20, Math.sin(a) * 16, z + (R() - 0.3) * 6)); m.rotateX(Math.PI / 2);
    sh.push(m);
  }
  g.add(merge(sh, crys, 'Crystal armor'));
  // Quasar Core Lance at the prow
  g.add(mesh(new THREE.ConeGeometry(0.55, 1.6, 10, 1, true), ivory, 'Lance cowl', [0, 0, 9.4], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.IcosahedronGeometry(0.38, 2), maw, 'Quasar Core Lance', [0, 0, 9.0]));
  // Trailing tendrils
  const td = [];
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const c = new THREE.CatmullRomCurve3([new THREE.Vector3(Math.cos(a) * 0.4, Math.sin(a) * 0.3, -8.8), new THREE.Vector3(Math.cos(a) * 1.0, Math.sin(a) * 0.8, -11), new THREE.Vector3(Math.cos(a + 0.5) * 0.7, Math.sin(a + 0.5) * 0.6, -13.5)]); td.push(mesh(new THREE.TubeGeometry(c, 20, 0.09, 5), flesh)); }
  g.add(merge(td, flesh, 'Tendrils'));
  return g;
}
export const hotspots = [
  { label: 'Quasar Core Lance', text: 'A contained micro-quasar collimated into a beam. At very close range it can bisect a Michael.', p: [0, 0, 9.6], link: 'mourners' },
  { label: 'Crystal armor', text: 'The Glass Rain began when Renowned crystal shells first slipped the Whipple System.', p: [0.2, 1.9, 0], link: 'nephilim-arms-and-armor' },
  { label: 'Living hull', text: 'A Mourner grown to 150–300 miles; regenerates under its armor plates, powered by Paraspace.', p: [1.7, 0, -2.5], link: 'nephilim-regrowth' },
];
