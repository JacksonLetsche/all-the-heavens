# Headless Blender exporter: bakes a rigged ship into glTF with morph targets,
# variant meshes and per-channel transform tracks, plus a rig sidecar JSON.
# blender -b ship.blend --factory-startup --python export_ship.py -- config.py out_dir
import bpy, sys, json, math, os, hashlib
import numpy as np
from mathutils import Matrix

argv = sys.argv[sys.argv.index("--")+1:]
CFG_PATH, OUT = argv[0], argv[1]
os.makedirs(OUT, exist_ok=True)
O = bpy.data.objects; scene = bpy.context.scene; vl = bpy.context.view_layer
TOL = 2e-4

def log(*a): print("[export]", *a, flush=True)

# ---- helpers available to configs
def gn_input(objname, modname, socket):
    mod = O[objname].modifiers[modname]
    return getattr(mod.properties.inputs, socket)
def set_gn(objname, modname, socket, v):
    gn_input(objname, modname, socket).value = v; O[objname].update_tag()

cfg = {}
exec(open(CFG_PATH).read(), dict(globals(), CFG=cfg))
ROOT = O[cfg['root']]
if 'prepare' in cfg: cfg['prepare']()
scene.frame_set(cfg.get('rest_frame', 1))

def descendants(o):
    for c in o.children:
        yield c; yield from descendants(c)
skip = cfg.get('skip', lambda o: False)
meshes = [o for o in descendants(ROOT) if o.type in ('MESH','CURVE') and not o.hide_render and o.visible_get() and not skip(o)]
keep = set()
for o in meshes:
    p = o
    while p is not None and p != ROOT:
        keep.add(p); p = p.parent
nodes = [o for o in descendants(ROOT) if o in keep]  # parents before children
meshset = set(meshes)
log("meshes", len(meshes), "nodes", len(nodes))

def snap():
    dg = bpy.context.evaluated_depsgraph_get(); out = {}
    for o in nodes:
        e = o.evaluated_get(dg)
        pw = e.parent.matrix_world if e.parent else Matrix.Identity(4)
        loc = np.array(pw.inverted() @ e.matrix_world, np.float64)
        rec = {'m': loc}
        if o in meshset:
            m = e.to_mesh()
            co = np.empty(len(m.vertices)*3, np.float32); m.vertices.foreach_get('co', co)
            rec['n'] = len(m.vertices); rec['f'] = len(m.polygons); rec['co'] = co
            e.to_mesh_clear()
        out[o.name] = rec
    return out

def mesh_now(o):
    dg = bpy.context.evaluated_depsgraph_get()
    return bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=False, depsgraph=dg)

def update(): vl.update()

REST = snap()
log("rest faces", sum(r.get('f',0) for r in REST.values()))
rest_mesh = {}
for o in meshes: rest_mesh[o.name] = mesh_now(o)

tracks = {}      # ch -> node -> {v: m}
morphs = {}      # node -> list of (ch, v, co)
vstates = {}     # node -> list of (ch, v, n, co, mesh, m)
ctxkeys = []     # (ch, v, node, co)
channels = cfg['channels']
for ch in channels:
    cid = ch['id']; rest_v = ch.get('rest', 0.0)
    if ch.get('viewer_only'): continue
    ctx = ch.get('context')
    if ctx:
        for (oc, ov) in ctx: next(c for c in channels if c['id']==oc)['set'](ov)
        update(); CBASE = snap()
    for v in ch['samples']:
        ch['set'](v); update(); S = snap()
        for o in nodes:
            nm = o.name; a = S[nm]; b = REST[nm]
            if ctx:
                c0 = CBASE[nm]
                if o in meshset and c0['n'] != b['n'] and a['n'] == c0['n']:
                    ctxkeys.append((cid, v, nm, a['co']))
                continue
            if np.abs(a['m'] - b['m']).max() > 1e-5:
                tracks.setdefault(cid, {}).setdefault(nm, {})[v] = a['m']
            if o in meshset:
                if a['n'] != b['n']:
                    vstates.setdefault(nm, []).append((cid, v, a['n'], a['co'], mesh_now(o) if a['n'] else None, a['m']))
                elif a['n'] and np.abs(a['co'] - b['co']).max() > TOL:
                    morphs.setdefault(nm, []).append((cid, v, a['co']))
        ch['set'](rest_v)
    if ctx:
        for (oc, ov) in ctx:
            c = next(c for c in channels if c['id']==oc); c['set'](c.get('rest', 0.0))
    update()
    log("channel", cid, "tracks", len(tracks.get(cid, {})), "morph objs", sum(1 for k,l in morphs.items() if any(x[0]==cid for x in l)), "variant objs", sum(1 for k,l in vstates.items() if any(x[0]==cid for x in l)))

# ---- materials
src_mats = {m.name: m for m in bpy.data.materials}
for m in list(bpy.data.materials): m.name = m.name + "__src"
MAT = cfg.get('materials', {})
made = {}
def web_mat(name):
    if name in made: return made[name]
    spec = MAT.get(name)
    if spec is None:
        for k, s in MAT.items():
            if k.endswith('*') and name.startswith(k[:-1]): spec = s; break
    spec = spec or {}
    src = src_mats.get(name)
    col, met, rough = (0.5, 0.5, 0.5), 0.0, 0.5
    if src and src.node_tree:
        for n in src.node_tree.nodes:
            if n.bl_idname == 'ShaderNodeBsdfPrincipled':
                i = n.inputs
                if not i['Base Color'].is_linked: col = tuple(i['Base Color'].default_value[:3])
                met = i['Metallic'].default_value; rough = i['Roughness'].default_value; break
    col = spec.get('color', col); met = spec.get('metal', met); rough = spec.get('rough', rough)
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = met; b.inputs['Roughness'].default_value = rough
    if 'emit' in spec:
        b.inputs['Emission Color'].default_value = (*spec['emit'], 1); b.inputs['Emission Strength'].default_value = spec.get('emit_strength', 1.0)
    made[name] = m; return m

def retarget(mesh):
    for i, m in enumerate(mesh.materials):
        if m is None: continue
        base = m.name[:-5] if m.name.endswith('__src') else m.name
        mesh.materials[i] = web_mat(base)

# ---- build export scene
for o in nodes: o.name = o.name + "__src"
coll = bpy.data.collections.new("WEB_EXPORT"); scene.collection.children.link(coll)
new = {}
def mk(name, data, parent, mloc):
    ob = bpy.data.objects.new(name, data); coll.objects.link(ob)
    if parent is not None: ob.parent = parent; ob.matrix_parent_inverse = Matrix.Identity(4)
    ob.matrix_basis = Matrix(mloc.tolist()); return ob
rootob = mk(cfg['root'], None, None, np.array(ROOT.matrix_world, np.float64))
for o in nodes:
    nm = o.name[:-5]
    par = new.get(o.parent.name[:-5]) if o.parent and o.parent != ROOT else rootob
    data = rest_mesh.get(nm)
    if data: retarget(data)
    new[nm] = mk(nm, data, par, REST[nm]['m'])

def key_name(c, v): return f"{c}={v:g}"
# morph targets on base meshes
for nm, lst in morphs.items():
    ob = new[nm]; ob.shape_key_add(name='Basis', from_mix=False)
    for (c, v, co) in lst:
        sk = ob.shape_key_add(name=key_name(c, v), from_mix=False); sk.data.foreach_set('co', co)
# variant groups
variants = {}
for nm, lst in vstates.items():
    groups = {}
    for st in lst: groups.setdefault(st[2], []).append(st)
    out = []
    for n, sts in groups.items():
        if n == 0:
            out.append({'node': None, 'states': [[c, v, None] for (c, v, *_ ) in sts]}); continue
        base = max(sts, key=lambda s: abs(s[1]))
        gname = f"{nm}~{len(out)}"
        mesh = base[4]; retarget(mesh)
        ob = mk(gname, mesh, new[nm].parent, base[5])
        states = []; keys = []
        for (c, v, nn, co, me, mm) in sts:
            if (c, v) == (base[0], base[1]) or np.abs(co - base[3]).max() <= TOL:
                states.append([c, v, None]); continue
            dup = next((k for k in keys if np.abs(k[1] - co).max() <= TOL), None)
            if dup: states.append([c, v, dup[0]]); continue
            kn = key_name(c, v); keys.append((kn, co)); states.append([c, v, kn])
        ctx = [(c, v, co) for (c, v, node, co) in ctxkeys if node == nm and len(co) == len(base[3])]
        for (c, v, co) in ctx:
            keys.append((key_name(c, v), co))
        if keys:
            ob.shape_key_add(name='Basis', from_mix=False)
            for kn, co in keys:
                sk = ob.shape_key_add(name=kn, from_mix=False); sk.data.foreach_set('co', co)
        out.append({'node': gname, 'base': [base[0], base[1]], 'states': states, 'ctx': [[c, v, key_name(c, v)] for (c, v, co) in ctx]})
    variants[nm] = out

# ---- tracks to glTF space
C = np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1]], np.float64); Ci = np.linalg.inv(C)
def to_gltf(m, is_root=False):
    g = C @ m @ Ci
    return [round(float(x), 6) for x in g.T.reshape(-1)]  # column-major
trk = {}
for cid, nd in tracks.items():
    trk[cid] = {}
    for nm, sv in nd.items():
        trk[cid][nm] = {'rest': to_gltf(REST[nm]['m']), 'samples': [[v, to_gltf(m)] for v, m in sorted(sv.items())]}

# ---- export
bpy.ops.object.select_all(action='DESELECT')
for ob in coll.objects: ob.select_set(True)
props = {p.identifier for p in bpy.ops.export_scene.gltf.get_rna_type().properties}
kw = dict(filepath=os.path.join(OUT, cfg['id'] + '.glb'), export_format='GLB', use_selection=True,
          export_apply=False, export_yup=True, export_morph=True, export_morph_normal=False,
          export_animations=False, export_cameras=False, export_lights=False, export_texcoords=False,
          export_normals=True, export_extras=False, export_skins=False)
kw = {k: v for k, v in kw.items() if k in props or k == 'filepath'}
bpy.ops.export_scene.gltf(**kw)
rig = {'id': cfg['id'], 'channels': [{k: v for k, v in ch.items() if k not in ('set',)} for ch in channels],
       'tracks': trk, 'morphs': {nm: [key_name(c, v) for (c, v, co) in lst] for nm, lst in morphs.items()},
       'variants': variants, 'ui': cfg.get('ui', {})}
json.dump(rig, open(os.path.join(OUT, cfg['id'] + '.rig.json'), 'w'))
log("done", kw['filepath'], os.path.getsize(kw['filepath']))
