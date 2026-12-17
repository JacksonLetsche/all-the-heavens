// Exports the placeholder starter models and merges them into models/manifest.json.
// Production ships (Rapier, Talon) come from tools/blender/ and keep their entries.
// Usage: node tools/build-models.mjs site/models
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// Node polyfill: GLTFExporter reads Blobs through FileReader.
globalThis.FileReader = class { readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend?.(); this.onload?.({ target: this }); }); } readAsDataURL(b) { b.arrayBuffer().then(r => { this.result = 'data:application/octet-stream;base64,' + Buffer.from(r).toString('base64'); this.onloadend?.(); }); } };

const out = process.argv[2];
const list = [
  { id: 'michael-class', file: './models/michael.mjs', title: 'Michael-class dreadnought', faction: 'Kingdom', article: 'michael-class', scale: '70–150 miles', blurb: 'The apex of human naval engineering: strategic annihilation and supreme command.' },
  { id: 'astrea-vulcanus', file: './models/astrea.mjs', title: 'Astrea Vulcanus', faction: 'Kingdom', article: 'astrea-vulcanus', scale: '40 million miles', blurb: 'The Unassailable System: high command, head foundry, hyperstructure.' },
  { id: 'abaddon', file: './models/abaddon.mjs', title: 'Abaddon-class', faction: 'Nephilim', article: 'mourners', scale: '150–300 miles', blurb: 'An Armorbearer’s flagship and monstrosity forge, grown and then armored.' },
];
fs.mkdirSync(out, { recursive: true });
const manifest = [];
for (const m of list) {
  const mod = await import('./' + m.file.slice(2));
  const scene = new THREE.Scene(); const obj = mod.build(); scene.add(obj);
  // glTF JSON with embedded buffers, saved as .json so any static host (and the
  // claude.ai artifact) serves it; the GLTFLoader reads it like a .gltf file.
  const gltf = await new GLTFExporter().parseAsync(scene, { binary: false });
  const txt = JSON.stringify(gltf);
  fs.writeFileSync(path.join(out, m.id + '.gltf.json'), txt);
  const glb = { byteLength: txt.length };
  const { file, ...rest } = m;
  manifest.push({ ...rest, src: `models/${m.id}.gltf.json`, hotspots: mod.hotspots, starter: true });
  console.log(m.id, (glb.byteLength / 1024).toFixed(0) + ' KB');
}
const mf = path.join(out, 'manifest.json');
const prev = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, 'utf8')) : [];
const merged = prev.filter(e => e.production);
for (const e of manifest) merged.splice(e.id === 'michael-class' ? 0 : merged.length, 0, e);
fs.writeFileSync(mf, JSON.stringify(merged, null, 2));
