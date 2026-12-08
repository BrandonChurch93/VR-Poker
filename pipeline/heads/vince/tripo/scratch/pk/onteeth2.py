"""onteeth.py <pair> [eye x,y,z]: scratch print. The stick at the faces' pose c at the laugh's peak (peak.json): places on its surface (a ring of 12 every 1 mm along it) that show from the seat's eye and have an upper tooth behind them on the same line of sight; by where along the stick they lie (mm from the inner end)."""
import json,struct,sys,numpy as np
sys.path.insert(0,'/dev/shm/vh/op'); import rd
POSE={'offsetM':[-0.011,0.001,-0.011],'turnZRad':np.radians(9.5)}
peak=json.load(open('/dev/shm/vh/op/peak.json'))
EYE=np.array([float(x) for x in sys.argv[2].split(',')]) if len(sys.argv)>2 else np.array([-0.033391,-0.098559,1.145566])
def stick(p):
    raw=open(p,'rb').read(); jl=struct.unpack('<I',raw[12:16])[0]; j=json.loads(raw[20:20+jl]); b=raw[20+jl+8:]
    n=[x for x in j['nodes'] if x.get('name')=='toothpick'][0]; pr=j['meshes'][n['mesh']]['primitives'][0]; a=j['accessors'][pr['attributes']['POSITION']]
    o=j['bufferViews'][a['bufferView']].get('byteOffset',0)+a.get('byteOffset',0); P=np.frombuffer(b,'<f4',a['count']*3,o).reshape(-1,3).astype(float)
    return P,np.array(n['translation']),n['extras'].get('rideM',{})
def ray(o,d,A,B,C):
    e1=B-A; e2=C-A; h=np.cross(d,e2); det=(e1*h).sum(1); ok=np.abs(det)>1e-14; dd=np.where(ok,det,1)
    s=o-A; u=(s*h).sum(1)/dd; q=np.cross(s,e1); v=(q@d)/dd; t=(e2*q).sum(1)/dd
    m=ok&(u>=0)&(v>=0)&(u+v<=1)&(t>1e-6)
    return t[m],np.where(m)[0]
print('peak',{k:v for k,v in peak.items() if k.startswith(('jaw','mouth'))})
for t in ('film','rough'):
    d=sys.argv[1]; P,T,part,eyes,F=rd.load(f'{d}/vince-head.{t}.glb'); S,tr,ride=stick(f'{d}/vince-head.{t}.glb')
    c,s=np.cos(POSE['turnZRad']),np.sin(POSE['turnZRad']); R=np.array([[c,-s,0],[s,c,0],[0,0,1]]); pt=part[F[:,0]]
    for k in (10,):
        w={n:x*k/10 for n,x in peak.items()}; Q=P+sum(x*T[n] for n,x in w.items())
        at=tr+np.array(POSE['offsetM'])+sum(x*np.array(ride[n]) for n,x in w.items() if n in ride)
        W=S@R.T+at; cen=W.mean(0); ax=np.linalg.svd(W-cen,full_matrices=False)[2][0]; sv=(W-cen)@ax
        inner=cen+sv.min()*ax; outer=cen+sv.max()*ax
        if abs(inner[0])>abs(outer[0]): inner,outer=outer,inner
        ax=outer-inner; L=np.linalg.norm(ax); ax/=L
        # the stick's radius along it: from its points
        al=(W-inner)@ax; rr=np.linalg.norm((W-inner)-np.outer(al,ax),axis=1)
        A,B,C=Q[F[:,0]],Q[F[:,1]],Q[F[:,2]]; ut=pt==1
        u=np.cross(ax,[0,1,0]); u/=np.linalg.norm(u); v=np.cross(ax,u)
        hits={}; shown=0; tot=0
        for mm in np.arange(0.5,L*1000,1.0):
            r=np.interp(mm/1000,np.sort(al),rr[np.argsort(al)])
            for a in np.linspace(0,2*np.pi,12,endpoint=False):
                n=np.cos(a)*u+np.sin(a)*v; o=inner+ax*mm/1000+r*n; de=EYE-o; de/=np.linalg.norm(de)
                if n@de<=0: continue                      # the far side of the stick
                tot+=1
                if len(ray(o+de*1e-5,de,A,B,C)[0]): continue  # the head stands before it
                shown+=1
                tb,ib=ray(o-de*0.0065,-de,A,B,C)
                nm='nothing' if len(tb)==0 else {0:'skin',1:'upper teeth',2:'lower teeth',3:'tongue',4:'gums',5:'lining'}.get(int(pt[ib[np.argmin(tb)]]),'other')
                if mm<=21 or len(sys.argv)>3: hits[nm]=hits.get(nm,0)+1
        print(d.split('/')[-1],t,'stick %.1f mm; places on its near side %d, showing from the seat %d, what stands first behind the showing places of its first 21 mm (count %d): %s'%(L*1000,tot,shown,sum(hits.values()),hits))
