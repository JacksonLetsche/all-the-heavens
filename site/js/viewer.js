// 3D viewer: loads glTF/GLB models into a starfield stage with orbit controls,
// bloom on emissive parts, hotspots, part toggles, exploded view and lighting presets.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
// Tag every object that came from a named glTF node with its original name.
function tagKeys(gltf) {
  const json = gltf.parser.json;
  gltf.scene.traverse(o => { const a = gltf.parser.associations.get(o); const nd = a && a.nodes !== undefined ? json.nodes[a.nodes] : null; if (nd?.name) o.userData.key = nd.name; });
  return gltf;
}
const cache = new Map();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const LIGHTS = {
  'deep-space': { label: 'Deep space', key: [0xfff4e6, 2.6], rim: [0x9fdcf0, 1.6], amb: 0.12, env: 0.35, bloom: 0.7 },
  hangar: { label: 'Hangar', key: [0xffffff, 2.0], rim: [0xffffff, 0.8], amb: 0.35, env: 0.9, bloom: 0.35 },
  astrea: { label: 'Astrea light', key: [0xffc98a, 3.2], rim: [0xb0242c, 1.4], amb: 0.1, env: 0.3, bloom: 0.9 },
};

function stars(n = 2400, r = 400) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    p.set([s * Math.cos(t) * r, u * r, s * Math.sin(t) * r], i * 3);
    const w = 0.55 + Math.random() * 0.45, tint = Math.random();
    c.set(tint > 0.92 ? [w, w * 0.8, w * 0.7] : tint < 0.08 ? [w * 0.75, w * 0.9, w] : [w, w, w], i * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size: 1.4, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false }));
}

export class Viewer {
  constructor(el, opts = {}) {
    this.el = el; this.opts = { controls: true, autoRotate: true, bloom: true, light: 'deep-space', zoom: true, ...opts };
    el.classList.add('viewer');
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: !!opts.capture });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.0;
    this.renderer.setClearColor(getComputedStyle(el).getPropertyValue('--stage').trim() || '#121316');
    el.prepend(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(opts.fov || 35, 1, 0.01, 5000);
    const pm = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.35;
    this.sky = stars(); this.scene.add(this.sky);
    this.key = new THREE.DirectionalLight(0xffffff, 2.5); this.key.position.set(5, 6, 4);
    this.rim = new THREE.DirectionalLight(0x9fdcf0, 1.5); this.rim.position.set(-6, -2, -5);
    this.amb = new THREE.AmbientLight(0xffffff, 0.15);
    this.scene.add(this.key, this.rim, this.amb);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.07, autoRotate: this.opts.autoRotate && !reduce, autoRotateSpeed: 0.6, enabled: this.opts.controls, enableZoom: this.opts.zoom, enablePan: !!this.opts.pan });
    this.controls.addEventListener('start', () => { this.idle = 0; if (this.opts.autoRotate) this.controls.autoRotate = false; });
    if (this.opts.bloom) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.7, 0.5, 1.0);
      this.composer.addPass(this.bloom); this.composer.addPass(new OutputPass());
    }
    this.pins = []; this.idle = 0; this.explode = 0; this.clock = new THREE.Clock();
    this.setLight(this.opts.light);
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(el);
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }); this.io.observe(el);
    this.visible = true; this.resize();
    const loop = () => { this.raf = requestAnimationFrame(loop); if (this.visible && !document.hidden) this.frame(); };
    loop();
  }
  setLight(id) {
    const L = LIGHTS[id] || LIGHTS['deep-space']; this.light = id;
    this.key.color.set(L.key[0]); this.key.intensity = L.key[1];
    this.rim.color.set(L.rim[0]); this.rim.intensity = L.rim[1];
    this.amb.intensity = L.amb; this.scene.environmentIntensity = L.env;
    if (this.bloom) this.bloom.strength = L.bloom;
  }
  resize() {
    const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    const sx = (this.opts.shiftX || 0) * (w > 860 ? 1 : 0);
    if (sx) this.camera.setViewOffset(w, h, -w * sx, 0, w, h); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.composer?.setSize(w, h); this.bloom?.resolution.set(w / 2, h / 2);
  }
  async load(src, onProgress) {
    let gltf = cache.get(src);
    if (!gltf) { gltf = tagKeys(await loader.loadAsync(src, e => onProgress?.(e))); cache.set(src, gltf); }
    this.setObject(gltf.scene.clone(true));
    return this.model;
  }
  async loadFile(file) {
    const buf = await file.arrayBuffer();
    const gltf = tagKeys(await new Promise((res, rej) => loader.parse(buf, '', res, rej)));
    this.setObject(gltf.scene); return this.model;
  }
  setObject(obj) {
    if (this.model) this.scene.remove(this.model);
    this.rig = null;
    this.model = obj; this.scene.add(obj);
    // centre and frame
    const box = new THREE.Box3(); obj.updateMatrixWorld(true);
    obj.traverse(o => { if (!o.isMesh && !o.isLineSegments) return; let n = o; while (n && !n.userData.key) n = n.parent; if (/~|^FX_/.test(n?.userData.key || '')) return; box.expandByObject(o, true); });
    if (box.isEmpty()) box.setFromObject(obj);
    const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
    obj.position.sub(c);
    this.radius = s.length() / 2; this.size = s;
    this.parts = [];
    const label = o => { let n = o; while (n && !n.userData.key) n = n.parent; return (n?.userData.key || o.name || '').replace(/\.\d+$/, '').replace(/_/g, ' '); };
    obj.traverse(o => { if (o.isMesh || o.isLineSegments) { o.userData.label = label(o); o.userData.home = o.position.clone(); o.userData.dir = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).sub(c); this.parts.push(o); } });
    this.frameView();
    this.wire(this.wireOn);
    this.applyExplode();
  }
  frameView(dir = this.opts.dir || [1, 0.45, 1.15]) {
    const r = this.radius || 1, d = r / Math.sin(THREE.MathUtils.degToRad(this.camera.fov / 2)) * (this.opts.distance || 0.92);
    const v = new THREE.Vector3(...dir).normalize().multiplyScalar(d);
    this.camera.position.copy(v); this.camera.near = r / 100; this.camera.far = r * 100; this.camera.updateProjectionMatrix();
    this.controls.target.set(0, 0, 0); this.controls.minDistance = r * 0.6; this.controls.maxDistance = r * 6; this.controls.update();
    this.sky.scale.setScalar(r / 4);
  }
  stats() {
    let tris = 0, mats = new Set();
    for (const o of this.parts || []) { const g = o.geometry; if (!g) continue; tris += (g.index ? g.index.count : g.attributes.position.count) / (o.isMesh ? 3 : 2); [].concat(o.material).forEach(m => mats.add(m)); }
    return { tris: Math.round(tris), parts: (this.parts || []).length, materials: mats.size };
  }
  wire(on) {
    this.wireOn = !!on;
    for (const o of this.parts || []) if (o.isMesh) [].concat(o.material).forEach(m => { m.wireframe = this.wireOn; });
  }
  setExplode(v) { this.explode = v; this.applyExplode(); }
  applyExplode() {
    const k = this.explode * (this.radius || 1) * 0.5;
    for (const o of this.parts || []) { const d = o.userData.dir.clone(); const len = d.length() || 1; o.position.copy(o.userData.home).addScaledVector(d.divideScalar(len), k * Math.min(1.5, len / (this.radius || 1) * 2 + 0.25)); }
  }
  setHotspots(list, host, onPick) {
    this.pinsEl?.remove(); this.pins = [];
    if (!list?.length) return;
    const wrap = document.createElement('div'); wrap.className = 'pins'; host.append(wrap); this.pinsEl = wrap;
    list.forEach((h, i) => {
      const b = document.createElement('button'); b.className = 'pin'; b.type = 'button'; b.textContent = i + 1; b.setAttribute('aria-label', h.label);
      b.addEventListener('click', e => { e.stopPropagation(); onPick?.(h, i, b); });
      wrap.append(b); this.pins.push({ h, b, v: new THREE.Vector3(...h.p) });
    });
  }
  showPins(on) { if (this.pinsEl) this.pinsEl.style.display = on ? '' : 'none'; }
  frame() {
    const dt = this.clock.getDelta();
    if (this.opts.autoRotate && !this.controls.autoRotate && !reduce) { this.idle += dt; if (this.idle > 6) this.controls.autoRotate = true; }
    this.controls.update();
    this.sky.rotation.y += dt * 0.002;
    this.rig?.step(Math.min(dt, 0.1));
    if (this.pins.length && this.model) {
      const w = this.el.clientWidth, h = this.el.clientHeight, cam = this.camera.position;
      for (const p of this.pins) {
        const v = p.v.clone(); this.model.localToWorld(v);
        const facing = v.clone().sub(this.controls.target).normalize().dot(cam.clone().sub(this.controls.target).normalize());
        v.project(this.camera);
        p.b.style.left = ((v.x + 1) / 2 * w) + 'px'; p.b.style.top = ((1 - v.y) / 2 * h) + 'px';
        p.b.classList.toggle('hidden', facing < -0.15);
        p.b.style.visibility = v.z > 1 ? 'hidden' : '';
      }
    }
    this.composer ? this.composer.render() : this.renderer.render(this.scene, this.camera);
  }
  dispose() {
    cancelAnimationFrame(this.raf); this.ro.disconnect(); this.io.disconnect(); this.controls.dispose();
    this.composer?.dispose(); this.renderer.dispose(); this.renderer.forceContextLoss?.(); this.renderer.domElement.remove(); this.pinsEl?.remove();
  }
}
