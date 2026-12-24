// Compress a baked ship GLB with gltfpack and write site/models/<id>.gltf.json (+ rig sidecar).
// node tools/pack-ship.mjs <in.glb> <rig.json> <id> [simplify=0.5]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const [inp, rig, id, si = '0.5'] = process.argv.slice(2);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-'));
const out = path.join(tmp, id + '.gltf');
execFileSync('node_modules/.bin/gltfpack', ['-i', inp, '-o', out, '-kn', '-km', '-ke', '-cc', '-vp', '16', '-si', si], { stdio: 'inherit' });
const g = JSON.parse(fs.readFileSync(out, 'utf8'));
for (const b of g.buffers) {
  if (b.uri && !b.uri.startsWith('data:')) {
    const bin = fs.readFileSync(path.join(tmp, b.uri));
    b.uri = 'data:application/octet-stream;base64,' + bin.toString('base64');
  }
}
fs.writeFileSync(`site/models/${id}.gltf.json`, JSON.stringify(g));
fs.copyFileSync(rig, `site/models/${id}.rig.json`);
console.log(id, (fs.statSync(`site/models/${id}.gltf.json`).size / 1e6).toFixed(2), 'MB');
