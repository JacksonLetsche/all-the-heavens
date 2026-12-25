import bpy, sys, re, json
import numpy as np
from collections import defaultdict
OUT=sys.argv[sys.argv.index("--")+1]
OV0=json.load(open(sys.argv[sys.argv.index('--')+2])) if len(sys.argv)>sys.argv.index('--')+2 else {}
sc=bpy.context.scene
def _find(lc,name):
    if lc.name==name: return lc
    for c in lc.children:
        r=_find(c,name)
        if r: return r
def _all(l):
    yield l
    for c in l.children: yield from _all(c)
_was=[l for l in _all(bpy.context.view_layer.layer_collection) if l.exclude and not any(a.exclude for a in [])]
_was=[l for l in _was if not l.children or True]
for cn in OV0.get('_include',[]):
    lc=_find(bpy.context.view_layer.layer_collection,cn); p=bpy.context.view_layer.layer_collection
    # un-exclude the collection and its ancestors
    def path(l,name,acc):
        if l.name==name: return acc+[l]
        for c in l.children:
            r=path(c,name,acc+[l])
            if r: return r
    for l in path(p,cn,[]): l.exclude=False
    for l in _was:
        if l.name not in OV0.get('_include',[]) and l not in path(p,cn,[]): l.exclude=True
bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get()
def matinfo(m):
    d=dict(color=(0.5,0.5,0.5),metal=0.0,rough=0.6,emit=(0,0,0),estr=0.0)
    if m and m.use_nodes and m.node_tree:
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':
                d['color']=tuple(n.inputs['Base Color'].default_value)[:3]; d['metal']=n.inputs['Metallic'].default_value; d['rough']=n.inputs['Roughness'].default_value
                d['emit']=tuple(n.inputs['Emission Color'].default_value)[:3]; d['estr']=n.inputs['Emission Strength'].default_value; d['linked']=n.inputs['Base Color'].is_linked
            if n.type=='EMISSION':
                d['emit']=tuple(n.inputs['Color'].default_value)[:3]; d['estr']=n.inputs['Strength'].default_value
    if m:
        d['vp']=tuple(m.diffuse_color)[:3]
        if d.get('linked'): d['color']=d['vp']
    return d
# pass 1: collect instances
insts=[]
for inst in dg.object_instances:
    o=inst.object
    if o.type!='MESH' or not inst.show_self: continue
    src=o.original
    if inst.is_instance:
        par=inst.parent.original; top=par.users_collection[0].name if par.users_collection else ''
        cat='small' if 'SmallCannons' in top else 'gun'
        ic=par.instance_collection.name if par.instance_collection else top
        label=ic
    else: cat='hull'; label=src.name
    insts.append((src.data.name, cat, label, np.array(inst.matrix_world, np.float64)))
vol={}
for me in bpy.data.meshes:
    if len(me.vertices):
        c=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',c); c=c.reshape(-1,3); vol[me.name]=float(np.prod(np.maximum(c.max(0)-c.min(0),1e-6)))
smalls=sorted({dn for dn,cat,l,M in insts if cat=='small'}, key=lambda n:-vol.get(n,0))
print("small meshes", [(n,round(vol[n],2)) for n in smalls])
keep=set(smalls[:2]) if OV0.get('_small',True) else set()
insts=[t for t in insts if t[1]!='small' or t[0] in keep]
MIN=float(OV0.get('_min',20.0))
def diag(dn,M):
    me=bpy.data.meshes[dn]
    if not len(me.vertices): return 0
    c=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',c); c=c.reshape(-1,3)
    return float(np.linalg.norm((c.max(0)-c.min(0))*np.linalg.norm(M[:3,:3],axis=0)))
from collections import Counter as _C
dropped=_C(); kept=[]
for t in insts:
    if t[1]!='hull' and diag(t[0],t[3])<MIN: dropped[t[2]]+=1
    else: kept.append(t)
print("dropped", dict(dropped)); insts=kept
print("instances", len(insts))
# size probe
import collections
RATIO={'hull':1.0,'gun':0.2,'small':0.0}
need=collections.defaultdict(set)
for dn,cat,label,M in insts: need[dn].add(cat)
geo={}
tmpc=bpy.data.collections.new("tmp"); sc.collection.children.link(tmpc)
for dn,cats in need.items():
    me=bpy.data.meshes[dn]
    for cat in cats:
        ob=bpy.data.objects.new("tmp_"+dn+cat, me); tmpc.objects.link(ob)
        r=RATIO[cat]
        if cat=='gun':
            nt=sum(len(p.vertices)-2 for p in me.polygons)
            rr=max(r, min(1.0, 40/max(nt,1)))
            md=ob.modifiers.new("d",'DECIMATE'); md.ratio=rr
        geo[(dn,cat)]=ob
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
G={}
for (dn,cat),ob in geo.items():
    e=ob.evaluated_get(dg); m=e.to_mesh(); m.calc_loop_triangles()
    co=np.empty(len(m.vertices)*3,np.float64); m.vertices.foreach_get('co',co); co=co.reshape(-1,3)
    tri=np.empty(len(m.loop_triangles)*3,np.int32); m.loop_triangles.foreach_get('vertices',tri); tri=tri.reshape(-1,3)
    mi=np.empty(len(m.loop_triangles),np.int32); m.loop_triangles.foreach_get('material_index',mi)
    mats=[s.material.name if s.material else 'none' for s in ob.material_slots] or ['none']
    if cat=='small':
        lo=co.min(0); hi=co.max(0)
        co=np.array([[x,y,z] for x in (lo[0],hi[0]) for y in (lo[1],hi[1]) for z in (lo[2],hi[2])],np.float64)
        tri=np.array([[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],[2,3,7],[2,7,6],[0,2,6],[0,6,4],[1,5,7],[1,7,3]],np.int32)
        mi=np.zeros(12,np.int32); mats=mats[:1]
    G[(dn,cat)]=(co,tri,mi,mats); e.to_mesh_clear()
def nice(label,cat):
    if cat=='small': return 'Small cannons'
    if cat=='gun':
        t=re.sub(r'^GUN[C3R]?_','',label); t=re.sub(r'_x?\d+.*$','',t); t=re.sub(r'_(Echelon\w*|Pair)$','',t)
        t=re.sub(r'(?<=[a-z])(?=[A-Z])',' ',t).replace('_',' ')
        return 'Guns: '+t
    if label in OV0.get('_names',{}): return OV0['_names'][label]
    t=re.sub(r'^P\d+[A-Z]?_','',label)
    for pat,name in [(r'^BERTH(\d)',r'Berth \1'),(r'^Berth',None),(r'^DOCKSENSOR','Dock sensors'),(r'^NAV','Navigation lights'),(r'^GOLD|GoldEdges','Gold edging'),(r'^MK_','Markings'),(r'^NG_','Nose gun'),(r'^RAD_','Radiators'),(r'BerthNumber','Markings')]:
        mm=re.match(pat,t) if pat.startswith('^') else re.search(pat,t)
        if mm: return mm.expand(name) if name and '\\' in name else (name or 'Berths')
    if label.startswith(('CA_State','State')): return 'Berths' if 'Berth' in label else 'Radiators'
    return re.sub(r'(?<=[a-z])(?=[A-Z])',' ',t).replace('_',' ').strip().capitalize()
B=defaultdict(lambda: dict(co=[],tri=[],mat=[],n=0,cat=None)); MATN={}
for dn,cat,label,M in insts:
    co,tri,mi,mats=G[(dn,cat)]
    if not len(tri): continue
    b=B[nice(label,cat)]; b['cat']=cat
    w=(co@M[:3,:3].T+M[:3,3])*0.001
    flip=np.linalg.det(M[:3,:3])<0
    t=tri[:, ::-1] if flip else tri
    b['co'].append(w); b['tri'].append(t+b['n']); b['n']+=len(w)
    gm=np.array([MATN.setdefault(n,len(MATN)) for n in mats],np.int32); b['mat'].append(gm[np.clip(mi,0,len(mats)-1)])
print("parts", len(B), {k:(sum(len(t) for t in v['tri'])) for k,v in B.items()})
print("total tris", sum(sum(len(t) for t in v['tri']) for v in B.values()))
info={n:matinfo(bpy.data.materials.get(n)) for n in MATN}
for n,d in info.items(): print("MAT",n,{k:(tuple(round(x,3) for x in v) if isinstance(v,tuple) else (round(v,3) if isinstance(v,float) else v)) for k,v in d.items()})
# build fresh scene
ns=bpy.data.scenes.new("export"); bpy.context.window.scene=ns
OV=json.load(open(sys.argv[sys.argv.index("--")+2])) if len(sys.argv)>sys.argv.index("--")+2 else {}
newm={}
for n,d in info.items():
    d={**d,**OV.get(n,{})}
    m=bpy.data.materials.new("X_"+n); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(*d['color'],1); p.inputs['Metallic'].default_value=d['metal']; p.inputs['Roughness'].default_value=d['rough']
    if d['estr']>0: p.inputs['Emission Color'].default_value=(*d['emit'],1); p.inputs['Emission Strength'].default_value=min(d['estr'],4.0)
    newm[n]=m
root=bpy.data.objects.new("Cathedral",None); ns.collection.objects.link(root)
order=sorted(MATN,key=MATN.get)
for name,b in B.items():
    co=np.concatenate(b['co']).astype(np.float32); tri=np.concatenate(b['tri']).astype(np.int32); mat=np.concatenate(b['mat'])
    used=sorted(set(mat.tolist())); remap=np.zeros(len(order),np.int32); 
    for i,u in enumerate(used): remap[u]=i
    me=bpy.data.meshes.new(name); me.vertices.add(len(co)); me.vertices.foreach_set('co',co.ravel())
    me.loops.add(tri.size); me.loops.foreach_set('vertex_index',tri.ravel())
    me.polygons.add(len(tri)); me.polygons.foreach_set('loop_start',np.arange(0,tri.size,3,dtype=np.int32)); me.polygons.foreach_set('loop_total',np.full(len(tri),3,np.int32))
    me.polygons.foreach_set('material_index',remap[mat]); me.polygons.foreach_set('use_smooth',np.full(len(tri), b['cat']=='gun'))
    for u in used: me.materials.append(newm[order[u]])
    me.update(calc_edges=True); me.validate()
    ob=bpy.data.objects.new(name,me); ob.parent=root; ns.collection.objects.link(ob)
bpy.data.scenes.remove(sc)
print('scenes',[x.name for x in bpy.data.scenes], len(bpy.context.scene.objects))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=False, export_apply=False, export_yup=True, export_materials='EXPORT', export_cameras=False, export_lights=False, export_animations=False, export_normals=True, export_texcoords=False)
print("exported", OUT)
