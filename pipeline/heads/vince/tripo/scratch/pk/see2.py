"""see2.py <pair> : scratch print (B3842 (4)). The stick at the faces' pose c; its inner end as it is and carried on by d mm along its own line; at each tenth of the laugh's rise (the peak's weights times k/10)."""
import json,struct,sys,numpy as np
sys.path.insert(0,'/dev/shm/vh/op'); import rd
POSE={'offsetM':[-0.011,0.001,-0.011],'turnZRad':np.radians(9.5)}
peak=json.load(open('/dev/shm/vh/op/peak.json'))
SEAT=np.array([-0.3222,-0.0354,0.946]); FRONT=np.array([0,0,1.0]); UPV=np.array([0,1.0,0])
def stick(p):
    raw=open(p,'rb').read(); jl=struct.unpack('<I',raw[12:16])[0]; j=json.loads(raw[20:20+jl]); b=raw[20+jl+8:]
    n=[x for x in j['nodes'] if x.get('name')=='toothpick'][0]; pr=j['meshes'][n['mesh']]['primitives'][0]; a=j['accessors'][pr['attributes']['POSITION']]
    o=j['bufferViews'][a['bufferView']].get('byteOffset',0)+a.get('byteOffset',0); P=np.frombuffer(b,'<f4',a['count']*3,o).reshape(-1,3).astype(float)
    return P,np.array(n['translation']),n['extras'].get('rideM',{})
def ray(o,d,A,B,C,tmax=np.inf):
    e1=B-A; e2=C-A; h=np.cross(d,e2); det=(e1*h).sum(1); ok=np.abs(det)>1e-14; dd=np.where(ok,det,1)
    s=o-A; u=(s*h).sum(1)/dd; q=np.cross(s,e1); v=(q@d)/dd; t=(e2*q).sum(1)/dd
    m=ok&(u>=0)&(v>=0)&(u+v<=1)&(t>1e-6)&(t<tmax)
    return t[m],np.where(m)[0]
DS=[0]+list(range(14,29,2)) if len(sys.argv)<3 else [0]+[int(x) for x in sys.argv[2].split(',')]
for t in ('film','rough'):
    d=sys.argv[1]; P,T,part,eyes,F=rd.load(f'{d}/vince-head.{t}.glb'); S,tr,ride=stick(f'{d}/vince-head.{t}.glb')
    c,s=np.cos(POSE['turnZRad']),np.sin(POSE['turnZRad']); R=np.array([[c,-s,0],[s,c,0],[0,0,1]])
    pt=part[F[:,0]]
    print(d.split('/')[-1],t)
    for dmm in DS:
        out=[]
        for k in (0,2,4,6,8,10):
            w={n:x*k/10 for n,x in peak.items()}
            Q=P+sum(x*T[n] for n,x in w.items())
            at=tr+np.array(POSE['offsetM'])+sum(x*np.array(ride[n]) for n,x in w.items() if n in ride)
            W=S@R.T+at; cen=W.mean(0); ax=np.linalg.svd(W-cen,full_matrices=False)[2][0]; sv=(W-cen)@ax
            inner=cen+sv.min()*ax; outer=cen+sv.max()*ax
            if abs(inner[0])>abs(outer[0]): inner,outer=outer,inner
            ax=outer-inner; L=np.linalg.norm(ax); ax/=L
            e=inner-ax*dmm*1e-3
            A,B,C=Q[F[:,0]],Q[F[:,1]],Q[F[:,2]]
            u=np.cross(ax,[0,1,0]); u/=np.linalg.norm(u); v=np.cross(ax,u); rad=0.0018
            ring=[e]+[e+rad*(np.cos(a)*u+np.sin(a)*v) for a in np.linspace(0,2*np.pi,12,endpoint=False)]
            seen=0; by={}
            for o in ring:
                tt,ii=ray(o,SEAT,A,B,C)
                if len(tt)==0: seen+=1
                else:
                    nm={0:'skin',1:'upper teeth',2:'lower teeth',3:'tongue',4:'gums',5:'lining'}.get(int(pt[ii[np.argmin(tt)]]),'other'); by[nm]=by.get(nm,0)+1
            # the new part (from the old inner end to the new) and what it passes through
            thru=[]
            if dmm>0:
                tt,ii=ray(inner,-ax,A,B,C,dmm*1e-3)
                for x,i in sorted(zip(tt,ii)):
                    nm={0:'skin',1:'upper teeth',2:'lower teeth',3:'tongue',4:'gums',5:'lining'}.get(int(pt[i]),'other'); o=inner-ax*x
                    sk=pt==0; ts,_=ray(o,SEAT,A[sk],B[sk],C[sk]); tf,_=ray(o,FRONT,A[sk],B[sk],C[sk])
                    thru.append('%s at %.1f mm%s'%(nm,x*1000,' (shows)' if (len(ts)==0 or len(tf)==0) else ' (skin before it)'))
            te=(pt==1)|(pt==2); ut=pt==1
            whole=[]
            for pose_on in (1,0):
                e2=e if pose_on else e-np.array(POSE['offsetM'])  # scratch: without the offset only (the turn kept), to see what the offset alone does
                tt,ii=ray(e2,ax,A[te],B[te],C[te],L+dmm*1e-3); sk=pt==0; n=0; sh=0
                for x in tt:
                    o=e2+ax*x; n+=1
                    if len(ray(o,SEAT,A[sk],B[sk],C[sk])[0])==0 or len(ray(o,FRONT,A[sk],B[sk],C[sk])[0])==0: sh+=1
                whole.append('%d (%d show)'%(n,sh))
            bs=len(ray(e,SEAT,A[te],B[te],C[te])[0])>0; bf=len(ray(e,FRONT,A[te],B[te],C[te])[0])>0; un=len(ray(e,UPV,A[ut],B[ut],C[ut])[0])>0
            tv=np.unique(F[te]); near=np.linalg.norm(Q[tv]-e,axis=1).min()*1000
            out.append('     rise %.1f: end at (%.1f, %.1f, %.1f) mm, %.1f mm from the nearest tooth point; open to the seat %d of 13%s; a tooth before it from the seat %s, from the front %s; under the upper row %s; new part through: %s; whole line through teeth at pose c %s, without the offset %s'%(k/10,*(e*1000),near,seen,(' (rest behind %s)'%by) if by else '',bs,bf,un,'; '.join(thru) or 'nothing',whole[0],whole[1]))
        print('  carried on %d mm (stick %.1f mm):'%(dmm,L*1000+dmm)); print('\n'.join(out))
