# Armament plan: hull-only orthographic renders plus every gun mount projected into each view.
# blender -b ship.blend --python plan.py -- out_dir ship_id GunsCollection[,GunsCollection...]
import bpy, sys, json, math
from mathutils import Vector, Matrix
from collections import Counter, defaultdict
a=sys.argv[sys.argv.index('--')+1:]; OUT,ID,GC=a[0],a[1],a[2].split(',')
sc=bpy.context.scene; dg=bpy.context.evaluated_depsgraph_get()
# leaf weapons
LEAF={'HeavyTriple':'heavy3','HeavyTwin':'heavy2','DPTriple':'dp','Rotary':'rotary','PDQuad':'pdquad','PIPL':'pipl','SmallTwin':'small'}
def kind(name):
    for k,v in LEAF.items():
        if k in name: return v
pts=defaultdict(list)
def walk(coll, M):
    k=kind(coll.name)
    subs=[o for o in coll.objects if o.type=='EMPTY' and o.instance_collection]
    if k and not subs: pts[k].append(M); return
    for o in subs: walk(o.instance_collection, M @ o.matrix_world)
    if k=='heavy2' or (k and subs): pass
    if not subs and not k: print('unclassified', coll.name)
    if subs and k: pts[k].append(M)
for cn in GC:
    for o in bpy.data.collections[cn].objects:
        if o.type=='EMPTY' and o.instance_collection: walk(o.instance_collection, o.matrix_world.copy())
print({k:len(v) for k,v in pts.items()})
# bounds of the hull (guns excluded)
for lc in bpy.context.view_layer.layer_collection.children[0].children if False else []: pass
def find(lc,name):
    if lc.name==name: return lc
    for c in lc.children:
        r=find(c,name)
        if r: return r
for cn in GC: find(bpy.context.view_layer.layer_collection,cn).exclude=True
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
mn=Vector((1e9,)*3); mx=Vector((-1e9,)*3)
for inst in dg.object_instances:
    o=inst.object
    if o.type!='MESH' or not inst.show_self: continue
    for c in o.bound_box:
        w=inst.matrix_world @ Vector(c)
        for i in range(3): mn[i]=min(mn[i],w[i]); mx[i]=max(mx[i],w[i])
ctr=(mn+mx)/2; size=mx-mn; print('bbox',mn,mx)
# render setup
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=24; sc.cycles.use_denoising=False
sc.render.film_transparent=True; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
sc.view_settings.view_transform='Standard'
clay=bpy.data.materials.new('clay'); clay.use_nodes=True; p=clay.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(.62,.62,.62,1); p.inputs['Roughness'].default_value=.85; p.inputs['Metallic'].default_value=0
bpy.context.view_layer.material_override=clay
for o in list(sc.objects):
    if o.type=='LIGHT': o.hide_render=True
w=sc.world or bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') ; bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=.35
for l in bg.inputs[0].links: w.node_tree.links.remove(l)
sun=bpy.data.objects.new('psun',bpy.data.lights.new('psun','SUN')); sun.data.energy=3.2; sun.data.angle=0.02; sc.collection.objects.link(sun)
cam=bpy.data.objects.new('pcam',bpy.data.cameras.new('pcam')); cam.data.type='ORTHO'; sc.collection.objects.link(cam); sc.camera=cam
far=size.length*2; cam.data.clip_start=1; cam.data.clip_end=far*2
X,Y,Z=Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1))
VIEWS=[('dorsal','Dorsal',Y,-X,Z),('ventral','Ventral',Y,X,-Z),('starboard','Starboard broadside',Y,Z,X)]
PAD=1.04; W=1800; out={'id':ID,'views':[],'counts':{k:len(v) for k,v in pts.items()}}
def face(M):
    n=(M.to_3x3() @ Z).normalized()
    if abs(n.z)>=abs(n.x): return 'dorsal' if n.z>0 else 'ventral'
    return 'starboard' if n.x>0 else 'port'
faces=Counter(); 
for k,v in pts.items():
    for M in v: faces[(k,face(M))]+=1
print(dict(faces))
for vid,label,r,u,b in VIEWS:
    eu=abs(size.dot(r))*PAD; ev=abs(Vector((abs(u.x)*size.x,abs(u.y)*size.y,abs(u.z)*size.z)).length)*PAD
    H=round(W*ev/eu); ev=eu*H/W
    sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.resolution_percentage=100
    cam.data.ortho_scale=eu
    R=Matrix((r,u,b)).transposed().to_4x4(); R.translation=ctr+b*far; cam.matrix_world=R
    sd=(-b*1.0 + u*0.55 - r*0.35).normalized()  # light travels along sd
    sun.rotation_euler=(-sd).to_track_quat('Z','Y').to_euler()
    sc.render.filepath=f'{OUT}/{ID}-{vid}.png'; bpy.ops.render.render(write_still=True)
    g={}
    for k,v in pts.items():
        arr=[]
        for M in v:
            if face(M)!=vid: continue
            d=M.translation-ctr
            arr+= [round((d.dot(r)/eu+.5)*10000), round((.5-d.dot(u)/ev)*10000)]
        if arr: g[k]=arr
    out['views'].append({'id':vid,'label':label,'w':W,'h':H,'pts':g})
out['faces']={f'{k}/{f}':n for (k,f),n in faces.items()}
json.dump(out,open(f'{OUT}/{ID}.plan.raw.json','w'),separators=(',',':'))
print('done')
