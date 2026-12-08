import sys, numpy as np
sys.path.insert(0,'.')
import glbio
g,b=glbio.load(sys.argv[1]); d=glbio.read_draw(g,b,'head')
P=d['attrs']['POSITION'].astype(np.float64); F=d['idx'].astype(np.int64).reshape(-1,3)
part=np.round(d['attrs']['_PART'][:,0]).astype(int)
pm=next(m for m in g['meshes'] if m['name']=='mouth_probe')['primitives'][0]
S=glbio.acc(g,b,pm['attributes']['POSITION']).astype(np.float64); Fs=glbio.acc(g,b,pm['indices']).astype(np.int64).reshape(-1,3)
def hits(o, dirv, tris, Pp):
    a,b_,c=Pp[tris[:,0]],Pp[tris[:,1]],Pp[tris[:,2]]
    e1,e2=b_-a,c-a; h=np.cross(dirv,e2); det=(e1*h).sum(1); ok=np.abs(det)>1e-14
    f=np.where(ok,1/np.where(ok,det,1),0); s=o-a; u=f*(s*h).sum(1); q=np.cross(s,e1); v=f*(q@dirv); t=f*(e2*q).sum(1)
    m=ok&(u>=0)&(v>=0)&(u+v<=1)&(t>1e-6)
    return np.nonzero(m)[0], t[m]
eye=np.array([0.0,P[part==5][:,1].mean(),1.2])   # in front, level with the mouth
for (i,j) in [tuple(int(x) for x in a.split('-')) for a in sys.argv[2:]] or ((0,13),(0,1),(0,14),(13,14)):
    out=[]
    for s in np.linspace(0.05,0.95,10):
        p=S[i]*(1-s)+S[j]*s; dv=eye-p; dv/=np.linalg.norm(dv)
        idx,t=hits(p,dv,F,P)
        pr=part[F[idx]].max(1) if len(idx) else np.array([])
        nrm=np.cross(P[F[idx,1]]-P[F[idx,0]],P[F[idx,2]]-P[F[idx,0]]); fc=(nrm@dv)>0
        out.append(''.join(str(int(x))+('f' if y else 'B') for x,y in zip(pr[np.argsort(t)],fc[np.argsort(t)])) or '-')
    print('edge',i,j,'parts met on the way to the front eye, nearest first (0 skin, 5 hollow):',out)
