import sys,json,numpy as np,cv2
out,ID=sys.argv[1],sys.argv[2]; d=json.load(open(f'{out}/{ID}.plan.raw.json')); T=np.load(f'{out}/{ID}.tris.npy').astype(np.float64)
n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); ln=np.linalg.norm(n,axis=1); ok=ln>0; T=T[ok]; n=n[ok]/ln[ok,None]
SS=2
for v in d['views']:
    c=v['cam']; r,u,b,ctr=[np.array(c[k]) for k in ('r','u','b','ctr')]; W,H=v['w']*SS,v['h']*SS
    P=T-ctr; x=(P@r/c['eu']+.5)*W; y=(.5-P@u/c['ev'])*H; z=P@b
    L=(b*1.0-u*0.55+r*0.35); L/=np.linalg.norm(L)
    sh=0.30+0.62*np.abs(n@L); order=np.argsort(z.max(1))  # far to near (camera at +b)
    img=np.zeros((H,W),np.uint8); al=np.zeros((H,W),np.uint8)
    pts=np.stack([x,y],-1); pi=np.round(pts*16).astype(np.int32)
    for i in order:
        g=int(sh[i]*255); cv2.fillConvexPoly(img,pi[i],g,cv2.LINE_8,4); cv2.fillConvexPoly(al,pi[i],255,cv2.LINE_8,4)
    img=cv2.resize(img,(v['w'],v['h']),interpolation=cv2.INTER_AREA); al=cv2.resize(al,(v['w'],v['h']),interpolation=cv2.INTER_AREA)
    cv2.imwrite(f"{out}/{ID}-{v['id']}.png",np.dstack([img,img,img,al]))
print('raster done',len(T))
