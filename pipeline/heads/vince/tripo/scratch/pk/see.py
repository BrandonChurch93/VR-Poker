"""see.py <pair> : scratch. The stick at the faces' pose c in the laugh's peak: where its inner end stands, and for an inner end carried on by d mm along its own line, what stands between its end face and the seat's eye."""
import json,struct,sys,numpy as np
sys.path.insert(0,'/dev/shm/vh/op'); import rd
POSE={'offsetM':[-0.011,0.001,-0.011],'turnZRad':np.radians(9.5)}   # scratch look only: the faces' pose c, read from his mail
peak=json.load(open('/dev/shm/vh/op/peak.json'))
ACROSS=np.array([0.947,0,0.322]); UP=np.array([-0.011,0.999,0.034]); EYE=np.cross(ACROSS,UP); EYE/=np.linalg.norm(EYE)
NAMES={0:'skin',1:'upper teeth',2:'lower teeth',3:'tongue',4:'gums',5:'lining',6:'hair',7:'brow'}
def stick(p):
    raw=open(p,'rb').read(); jl=struct.unpack('<I',raw[12:16])[0]; j=json.loads(raw[20:20+jl]); b=raw[20+jl+8:]
    n=[x for x in j['nodes'] if x.get('name')=='toothpick'][0]; pr=j['meshes'][n['mesh']]['primitives'][0]; a=j['accessors'][pr['attributes']['POSITION']]
    o=j['bufferViews'][a['bufferView']].get('byteOffset',0)+a.get('byteOffset',0); P=np.frombuffer(b,'<f4',a['count']*3,o).reshape(-1,3).astype(float)
    return P,np.array(n['translation']),n['extras'].get('rideM',{})
def hits(orig,dirv,A,B,C):
    # for each origin, the nearest hit along dirv on triangles A,B,C: returns (t, tri index) or (inf,-1)
    e1=B-A; e2=C-A; h=np.cross(dirv,e2); det=(e1*h).sum(1); ok=np.abs(det)>1e-12; out=[]
    for o in orig:
        s=o-A; u=(s*h).sum(1)/np.where(ok,det,1); q=np.cross(s,e1); v=(q@dirv)/np.where(ok,det,1); t=(e2*q).sum(1)/np.where(ok,det,1)
        m=ok&(u>=0)&(v>=0)&(u+v<=1)&(t>1e-5)
        if m.any(): i=np.where(m)[0][np.argmin(t[m])]; out.append((t[i],i))
        else: out.append((np.inf,-1))
    return out
for d in sys.argv[1:]:
  for t in ('film','rough'):
    P,T,part,eyes,F=rd.load(f'{d}/vince-head.{t}.glb'); Q=P+sum(w*T[k] for k,w in peak.items())
    S,tr,ride=stick(f'{d}/vince-head.{t}.glb'); c,s=np.cos(POSE['turnZRad']),np.sin(POSE['turnZRad']); R=np.array([[c,-s,0],[s,c,0],[0,0,1]])
    at=tr+np.array(POSE['offsetM'])+sum(w*np.array(ride[k]) for k,w in peak.items() if k in ride)
    W=S@R.T+at
    cen=W.mean(0); ax=np.linalg.svd(W-cen,full_matrices=False)[2][0]; sv=(W-cen)@ax
    inner=cen+sv.min()*ax; outer=cen+sv.max()*ax
    if abs(inner[0])>abs(outer[0]): inner,outer=outer,inner
    ax=(outer-inner); L=np.linalg.norm(ax); ax/=L
    near=(np.abs(Q[:,0]-inner[0])<0.03)&(np.abs(Q[:,1]-inner[1])<0.04)
    tri=F[near[F].any(1)]; A,B,C=Q[tri[:,0]],Q[tri[:,1]],Q[tri[:,2]]; pt=part[tri[:,0]]
    ut=(part==1); col=ut&(np.abs(Q[:,0]-inner[0])<0.004)
    print(d.split('/')[-1],t,'stick %.1f mm; inner end at (%.1f, %.1f, %.1f) mm; its line inward (%.2f, %.2f, %.2f); upper teeth near its x: y %.1f to %.1f, z %.1f to %.1f'%(L*1000,*(inner*1000),*(-ax),Q[col,1].min()*1000,Q[col,1].max()*1000,Q[col,2].min()*1000,Q[col,2].max()*1000))
    u=np.cross(ax,[0,1,0]); u/=np.linalg.norm(u); v=np.cross(ax,u); rad=0.0018
    for dmm in (0,4,8,12,16,20,24):
        e=inner-ax*dmm*1e-3; ring=[e]+[e+rad*(np.cos(a)*u+np.sin(a)*v) for a in np.linspace(0,2*np.pi,12,endpoint=False)]
        hs=hits(ring,EYE,A,B,C); seen=sum(1 for h in hs if h[1]<0); by={}
        for h in hs:
            if h[1]>=0: by[NAMES[int(pt[h[1]])]]=by.get(NAMES[int(pt[h[1]])],0)+1
        # what the line's new part passes through (from the old inner end to the new)
        seg=hits([inner],-ax,A,B,C)[0]; thru=[]; o=inner.copy(); left=dmm*1e-3
        while left>0:
            h=hits([o],-ax,A,B,C)[0]
            if h[1]<0 or h[0]>left: break
            thru.append('%s at %.1f mm'%(NAMES[int(pt[h[1]])],(dmm*1e-3-left+h[0])*1000)); o=o-ax*(h[0]+1e-5); left-=h[0]+1e-5
        print('   carried on %2d mm: end at (%.1f, %.1f, %.1f); of 13 places of its end face %d stand open to the seat, the rest behind %s; the new part passes through: %s'%(dmm,*(e*1000),seen,by,thru or 'nothing'))
