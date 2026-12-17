// Michael-class dreadnought: a cathedral nave of a hull, spinal relativity
// weapon along the keel, dorsal spires, flying buttresses and a stern drive bank.
import * as THREE from 'three';
import { loft, poly, M, mesh, merge, rng } from './kit.mjs';

export function build() {
  const R = rng(7), g = new THREE.Group(); g.name = 'Michael-class dreadnought';
  const hull = M.hull(), dark = M.hullDark(), bone = M.bone(), eng = M.engine(), win = M.windows();
  // Hull section: a flattened, chamfered octagon (broad shoulders, narrow keel).
  const sec = [[1, 0.15], [0.85, 0.55], [0.45, 0.8], [-0.45, 0.8], [-0.85, 0.55], [-1, 0.15], [-0.6, -0.55], [-0.2, -0.8], [0.2, -0.8], [0.6, -0.55]];
  const rings = [];
  const prof = [[-9, 0.9, 0.95], [-8.6, 1.15, 1.1], [-6, 1.2, 1.15], [-5.6, 1.05, 1.0], [-2, 1.05, 1.0], [-1.6, 1.25, 1.2], [1.5, 1.2, 1.15], [2, 0.95, 0.95], [5, 0.85, 0.85], [7, 0.55, 0.6], [8.6, 0.25, 0.3], [9.4, 0.06, 0.12]];
  for (const [z, sx, sy] of prof) rings.push({ z, sx, sy });
  g.add(mesh(loft(sec, rings), hull, 'Hull'));
  // Keel and spinal relativity weapon
  g.add(mesh(new THREE.CylinderGeometry(0.22, 0.26, 16, 12), dark, 'Spinal weapon housing', [0, -0.95, 0.5], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.TorusGeometry(0.26, 0.06, 8, 20), eng, 'Relativity weapon muzzle', [0, -0.95, 8.5]));
  // Dorsal spires (the "steeples")
  const spires = [], pins = [];
  for (const [z, h] of [[-4.2, 1.6], [-3.2, 2.4], [-0.3, 1.4], [0.6, 2.9], [3.2, 1.2], [4.6, 0.8]]) {
    spires.push(mesh(new THREE.BoxGeometry(0.55, h, 0.7), hull, '', [0, 0.8 + h / 2, z]));
    pins.push(mesh(new THREE.ConeGeometry(0.42, h * 0.55, 4), hull, '', [0, 0.8 + h + h * 0.27, z], [0, Math.PI / 4, 0]));
    spires.push(mesh(new THREE.BoxGeometry(0.9, 0.25, 1.1), hull, '', [0, 0.85, z]));
  }
  g.add(merge(spires, hull, 'Dorsal spires'));
  g.add(merge(pins, bone, 'Spire pinnacles'));
  // Flying buttresses down both flanks
  const butt = [];
  for (let z = -7.5; z <= 4.5; z += 1.5) for (const s of [-1, 1]) {
    butt.push(mesh(new THREE.BoxGeometry(0.12, 1.5, 0.35), hull, '', [s * 1.18, 0.35, z], [0, 0, s * 0.55]));
    butt.push(mesh(new THREE.BoxGeometry(0.3, 0.3, 0.5), hull, '', [s * 1.32, -0.25, z]));
  }
  g.add(merge(butt, dark, 'Flying buttresses'));
  // Broadside casemates
  const cas = [];
  for (let z = -7; z <= 4; z += 0.75) for (const s of [-1, 1]) {
    cas.push(mesh(new THREE.BoxGeometry(0.28, 0.22, 0.4), hull, '', [s * 1.12, 0.05, z]));
    cas.push(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 6), hull, '', [s * 1.3, 0.08, z + 0.05], [0, 0, Math.PI / 2]));
  }
  g.add(merge(cas, dark, 'Broadside casemates'));
  // Gallery lights: thin strips along the shoulders
  const strips = [];
  for (let z = -8; z <= 5; z += 0.25) if (R() > 0.35) for (const s of [-1, 1]) strips.push(mesh(new THREE.BoxGeometry(0.02, 0.05, 0.14), win, '', [s * 0.98, 0.42 + (R() > 0.5 ? 0.12 : 0), z]));
  g.add(merge(strips, win, 'Gallery lights'));
  // Stern drive bank
  const drv = [], glow = [];
  for (const [x, y, r] of [[0, 0.1, 0.55], [-0.75, 0.25, 0.38], [0.75, 0.25, 0.38], [-0.55, -0.45, 0.32], [0.55, -0.45, 0.32]]) {
    drv.push(mesh(new THREE.CylinderGeometry(r, r * 1.2, 1.2, 16), hull, '', [x, y, -9.4], [Math.PI / 2, 0, 0]));
    glow.push(mesh(new THREE.CircleGeometry(r * 0.95, 20), eng, '', [x, y, -10.02], [0, Math.PI, 0]));
  }
  g.add(merge(drv, dark, 'Drive bank'));
  g.add(merge(glow, eng, 'Drive glow'));
  g.rotation.y = 0;
  return g;
}
export const hotspots = [
  { label: 'Relativity weapon', text: 'Most Michaels carry two spinal relativity weapons; The Indomitable carries four.', p: [0, -0.95, 8.6], link: 'heavy-warship-weaponry' },
  { label: 'Dorsal spires', text: 'Command and SI galleries. The hull is rated for 70 to 150 miles.', p: [0, 3.9, 0.6], link: 'michael-class' },
  { label: 'Broadside casemates', text: 'Spine and broadside batteries, Kingdom Turret GWEs.', p: [1.35, 0.1, -2], link: 'ballistics-in-space' },
  { label: 'Drive bank', text: 'Twin Cascade Engines of 6 to 10 Sig each feed the drives and the guns.', p: [0, 0.1, -10.1], link: 'cascade-engine' },
];
