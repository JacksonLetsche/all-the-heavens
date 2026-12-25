# Armament plan for any ship. blender -b ship.blend --python plan2.py -- out_dir config.json
import bpy, sys, json
from mathutils import Vector, Matrix, Quaternion, Euler
from collections import Counter, defaultdict
a=sys.argv[sys.argv.index('--')+1:]; OUT=a[0]; C=json.load(open(a[1])); ID=C['id']
RULES=C.get('rules',[['StdTriple','std3'],['HeavyTriple','heavy3'],['MediumTwin','med2'],['HeavyTwin','heavy2'],['DPTriple','dp'],['PIPL','pipl'],['Rotary','rotary'],['PDQuad','pdquad'],['SmallTwin','small']])
def kind(n):
    for k,v in RULES:
        if k in n: return v
sc=bpy.context.scene; vl=bpy.context.view_layer
pts=defaultdict(list); unk=Counter(); hide=[]
def walk(coll,M):
    k=kind(coll.name)
    if k: pts[k].append((M.translation.copy(),(M.to_3x3()@Vector((0,0,1))).normalized())); return
    subs=[o for o in coll.objects if o.type=='EMPTY' and o.instance_collection]
    if not subs: unk[coll.name]+=1
    for o in subs: walk(o.instance_collection, M @ o.matrix_world)
skip=tuple(C.get('skip',['SYS_','HB_','D3_']))
for o in vl.objects:
    if o.type=='EMPTY' and o.instance_collection and not o.hide_render:
        if o.instance_collection.name.startswith(skip): continue
        n0=sum(len(v) for v in pts.values()); walk(o.instance_collection,o.matrix_world.copy())
        if sum(len(v) for v in pts.values())>n0: hide.append(o)
for P in C.get('points',[]):
    o=bpy.data.objects[P['object']]; me=o.data; rot=me.attributes.get(P.get('rot','mount_rot'))
    for i,v in enumerate(me.vertices):
        n=Vector((0,0,1))
        if rot:
            r=rot.data[i]
            val=getattr(r,'value',None) or getattr(r,'vector',None)
            n=(Quaternion(val) if len(val)==4 else Euler(val)).to_matrix()@n
        pts[P['type']].append((o.matrix_world@v.co,(o.matrix_world.to_3x3()@n).normalized()))
    hide.append(o)
for R in C.get('meshes',[]):  # [regex, type]
    import re
    for o in vl.objects:
        if o.type=='MESH' and re.match(R[0],o.name):
            pts[R[1]].append((o.matrix_world.translation.copy(),(o.matrix_world.to_3x3()@Vector((0,0,1))).normalized()))
    hd=re.compile(R[2]) if len(R)>2 else None
    if hd:
        for o in vl.objects:
            if hd.match(o.name): hide.append(o)
print('COUNTS',{k:len(v) for k,v in pts.items()},'UNK',dict(unk))
for o in hide: o.hide_render=True
for n in C.get('hide',[]):
    import re
    for o in vl.objects:
        if re.match(n,o.name): o.hide_render=True
for o in vl.objects:
    if o.type=='LIGHT' or (o.type=='MESH' and o.name.startswith(tuple(C.get('hide_prefix',['FX_','ENV_'])))): o.hide_render=True
vl.update(); dg=bpy.context.evaluated_depsgraph_get()
mn=Vector((1e12,)*3); mx=Vector((-1e12,)*3)
for inst in dg.object_instances:
    o=inst.object
    if o.type!='MESH' or not inst.show_self or o.original.hide_render: continue
    if inst.is_instance and inst.parent.original.hide_render: continue
    for c in o.bound_box:
        w=inst.matrix_world@Vector(c)
        for i in range(3): mn[i]=min(mn[i],w[i]); mx[i]=max(mx[i],w[i])
if C.get('raster'):
    import numpy as np
    T=[]
    for inst in dg.object_instances:
        o=inst.object
        if o.type!='MESH' or not inst.show_self or o.original.hide_render: continue
        if inst.is_instance and inst.parent.original.hide_render: continue
        me=o.data; me.calc_loop_triangles()
        if not len(me.loop_triangles): continue
        co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)
        tr=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',tr)
        M=np.array(inst.matrix_world,np.float64); w=co@M[:3,:3].T+M[:3,3]
        T.append(w[tr].reshape(-1,3,3).astype(np.float32))
    T=np.concatenate(T); np.save(f'{OUT}/{ID}.tris.npy',T); print('TRIS',len(T))
ctr=(mn+mx)/2; size=mx-mn; print('BBOX',[round(x) for x in mn],[round(x) for x in mx])
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=C.get('samples',24); sc.cycles.use_denoising=False
sc.render.film_transparent=True; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Standard'
sc.render.use_border=False; sc.render.use_compositing=False; sc.render.use_sequencer=False
clay=bpy.data.materials.new('clay'); clay.use_nodes=True; p=clay.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(.62,.62,.62,1); p.inputs['Roughness'].default_value=.85
dm=bpy.data.materials.new('depthmat'); dm.use_nodes=True; nt=dm.node_tree; nt.nodes.clear()
cd=nt.nodes.new('ShaderNodeNewGeometry'); dt=nt.nodes.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; nt.links.new(cd.outputs['Position'],dt.inputs[0]); mr=nt.nodes.new('ShaderNodeMapRange'); em=nt.nodes.new('ShaderNodeEmission'); mo=nt.nodes.new('ShaderNodeOutputMaterial')
nt.links.new(dt.outputs['Value'],mr.inputs['Value']); nt.links.new(mr.outputs['Result'],em.inputs['Color']); nt.links.new(em.outputs['Emission'],mo.inputs['Surface'])
mr.inputs['To Min'].default_value=.16; mr.inputs['To Max'].default_value=.8
vl.material_override=dm if C.get('depth') else clay
w=bpy.data.worlds.new('pw'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=.35
sun=bpy.data.objects.new('psun',bpy.data.lights.new('psun','SUN')); sun.data.energy=3.2; sun.data.use_shadow=C.get('shadow',True); sc.collection.objects.link(sun)
cam=bpy.data.objects.new('pcam',bpy.data.cameras.new('pcam')); cam.data.type='ORTHO'; sc.collection.objects.link(cam); sc.camera=cam
far=size.length*2; cam.data.clip_start=far*1e-4; cam.data.clip_end=far*2
AX={'+X':Vector((1,0,0)),'-X':Vector((-1,0,0)),'+Y':Vector((0,1,0)),'-Y':Vector((0,-1,0))}
F=AX[C.get('bow','+Y')]; Z=Vector((0,0,1)); S=F.cross(Z)  # starboard
VIEWS=[('dorsal','Dorsal',F,-S,Z),('ventral','Ventral',F,S,-Z),('starboard','Starboard broadside',F,Z,S)]
def face(n):
    if abs(n.z)>=abs(n.dot(S)): return 'dorsal' if n.z>0 else 'ventral'
    return 'starboard' if n.dot(S)>0 else 'port'
PAD=1.04; W=1800; out={'id':ID,'views':[],'counts':{k:len(v) for k,v in pts.items()}}
fc=Counter((k,face(n)) for k,v in pts.items() for _,n in v); print('FACES',{f'{k}/{f}':n for (k,f),n in sorted(fc.items())})
ext=lambda d: sum(abs(d[i])*size[i] for i in range(3))
for vid,label,r,u,b in VIEWS:
    eu=ext(r)*PAD; ev=ext(u)*PAD; H=max(2,round(W*ev/eu)); ev=eu*H/W
    sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.resolution_percentage=100; cam.data.ortho_scale=eu
    R=Matrix((r,u,b)).transposed().to_4x4(); R.translation=ctr+b*far; cam.matrix_world=R
    dt.inputs[1].default_value=b; mr.inputs['From Min'].default_value=ctr.dot(b)-ext(b)/2; mr.inputs['From Max'].default_value=ctr.dot(b)+ext(b)/2
    sd=(-b+u*0.55-r*0.35).normalized(); sun.rotation_euler=(-sd).to_track_quat('Z','Y').to_euler()
    if not C.get('raster'):
        sc.render.filepath=f'{OUT}/{ID}-{vid}.png'; bpy.ops.render.render(write_still=True)
    g={}
    for k,v in pts.items():
        arr=[]
        for pos,n in v:
            if face(n)!=vid: continue
            d=pos-ctr; arr+=[round((d.dot(r)/eu+.5)*10000),round((.5-d.dot(u)/ev)*10000)]
        if arr: g[k]=arr
    out['views'].append({'id':vid,'label':label,'w':W,'h':H,'pts':g,'cam':{'r':list(r),'u':list(u),'b':list(b),'ctr':list(ctr),'eu':eu,'ev':ev}})
json.dump(out,open(f'{OUT}/{ID}.plan.raw.json','w'),separators=(',',':')); print('DONE')
