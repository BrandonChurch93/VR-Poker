# rim.py <glb>: the hair's rim against the skin, and the skin's cut against the hair (mm; + is outside the other's surface)
import sys, json, struct, numpy as np
from collections import defaultdict
f=open(sys.argv[1],'rb').read()
jl=struct.unpack('<I',f[12:16])[0]; J=json.loads(f[20:20+jl]); B=f[20+jl+8:]
CT={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=J['accessors'][i]; n=NC[a['type']]; dt=np.dtype('<'+CT[a['componentType']]); bv=J['bufferViews'][a['bufferView']]
    return np.frombuffer(B,dtype=dt,count=a['count']*n,offset=bv.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],n)
Ps=[];Is=[];off=0
for m in J['meshes']:
    if m['name']!='head': continue
    for p in m['primitives']:
        P=acc(p['attributes']['POSITION']).astype(float)*1e3; I=acc(p['indices']).reshape(-1,3).astype(int)
        Ps.append(P); Is.append(I+off); off+=len(P)
P=np.vstack(Ps); I=np.vstack(Is)
e=np.vstack([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]); es=np.sort(e,axis=1); u,c=np.unique(es,axis=0,return_counts=True); oe=u[c==1]
par=list(range(len(P)))
def find(a):
    while par[a]!=a: par[a]=par[par[a]]; a=par[a]
    return a
for a,b in u:
    ra,rb=find(a),find(b)
    if ra!=rb: par[ra]=rb
comp=np.array([find(i) for i in range(len(P))]); tc=comp[I[:,0]]
ids,cnt=np.unique(comp[np.unique(I)],return_counts=True); order=ids[np.argsort(-cnt)]
skin=order[0]; hair=order[1]
def closest(Q,T):
    # Q (n,3), T (m,3,3) -> signed distance to nearest triangle, index
    a,b,c=T[:,0],T[:,1],T[:,2]; n=np.cross(b-a,c-a); nn=n/np.maximum(np.linalg.norm(n,axis=1),1e-12)[:,None]
    out=np.zeros(len(Q)); 
    for qi,q in enumerate(Q):
        ab=b-a; ac=c-a; ap=q-a
        d1=(ab*ap).sum(1); d2=(ac*ap).sum(1); d00=(ab*ab).sum(1); d01=(ab*ac).sum(1); d11=(ac*ac).sum(1)
        den=d00*d11-d01*d01; v=(d11*d1-d01*d2)/np.maximum(den,1e-18); w=(d00*d2-d01*d1)/np.maximum(den,1e-18)
        ins=(v>=0)&(w>=0)&(v+w<=1)
        pin=a+ab*v[:,None]+ac*w[:,None]
        best=np.full(len(a),1e9); cp=np.zeros_like(a)
        dd=np.linalg.norm(q-pin,axis=1); best[ins]=dd[ins]; cp[ins]=pin[ins]
        for s0,s1 in ((a,b),(b,c),(c,a)):
            d=s1-s0; t=np.clip(((q-s0)*d).sum(1)/np.maximum((d*d).sum(1),1e-18),0,1); pp=s0+d*t[:,None]; dd=np.linalg.norm(q-pp,axis=1)
            m=dd<best; best[m]=dd[m]; cp[m]=pp[m]
        k=int(np.argmin(best)); out[qi]=best[k]*np.sign(((q-cp[k])*nn[k]).sum() or 1.0)
    return out
Ts=P[I[tc==skin]]; Th=P[I[tc==hair]]
rim=np.unique(oe[comp[oe[:,0]]==hair]); d=closest(P[rim],Ts)
print('hair rim: %d points; over the skin by mm: min %.2f median %.2f max %.2f; standing off by 0.3 mm or more: %d; sunk 0.3 or more: %d'%(len(rim),d.min(),np.median(d),d.max(),(d>0.3).sum(),(d<-0.3).sum()))
for i in np.argsort(-d)[:12]: print('   off %.2f at x %.0f y %.0f z %.0f'%(d[i],*P[rim[i]]))
cut=np.unique(oe[comp[oe[:,0]]==skin]); cut=cut[P[cut,1]>-200]; d2=closest(P[cut],Th)
print('skin cut: %d points; from the hair surface mm (- is under it): min %.2f median %.2f max %.2f; outside the hair: %d'%(len(cut),d2.min(),np.median(d2),d2.max(),(d2>0).sum()))
for i in np.argsort(-d2)[:12]: print('   %.2f at x %.0f y %.0f z %.0f'%(d2[i],*P[cut[i]]))
