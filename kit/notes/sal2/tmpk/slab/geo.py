# shared: load body meshes (rest, chest frame) and posed heads; horizontal rays from a vertical axis.
import sys, json, numpy as np
sys.path.insert(0,'/tmp/k/slab')
from glb import Glb, islands
def body(tier, d='/tmp/k/vest/g_fc'):
    g=Glb(f'{d}/sal-body.{tier}.glb'); out={}
    names=['sal_shirt','sal_waistcoat','sal_jacket','sal_tie','sal_body'] if tier=='film' else ['sal_body','sal_jacket']
    for n in names:
        m=g.mesh(n)
        if m is None: continue
        out[n]=m
    return g,out
def roughkind(c):
    r,g,b=c[:,0],c[:,1],c[:,2]
    k=np.full(len(c),8)
    k[(r>0.35)&(g>0.25)&(r-b>=0.15)&(r>=g)&(g>=b)&(b<0.5)]=3
    k[(r>0.2)&(r<0.5)&(g<0.2)&(b<0.2)]=7
    k[(r>0.2)&(r<0.45)&(b>g+0.06)]=4
    k[(r<0.2)&(b>r)&(b>0.1)]=5
    return k
def target(m,name):
    if not m['targetNames'] or name not in m['targetNames']: return np.zeros_like(m['POSITION'])
    return m['targets'][m['targetNames'].index(name)]['POSITION']
def head(tier,pose):
    P=np.fromfile(f'/tmp/k/slab/hd/{tier}.head.{pose}.f32',np.float32).reshape(-1,3)
    I=np.fromfile(f'/tmp/k/slab/hd/{tier}.head.idx.u32',np.uint32).reshape(-1,3)
    return P,I
def hits(orig,dirs,V,T,eps=1e-9):
    """all hits: returns t array (nr,nt) with nan where none. orig (nr,3), dirs (nr,3)."""
    a=V[T[:,0]].astype(np.float64); e1=V[T[:,1]]-a; e2=V[T[:,2]]-a
    out=np.full((len(orig),len(T)),np.nan)
    for i in range(len(orig)):
        d=dirs[i]; p=np.cross(d,e2); det=(e1*p).sum(1)
        ok=np.abs(det)>eps; inv=np.where(ok,1/np.where(ok,det,1),0)
        tv=orig[i]-a; u=(tv*p).sum(1)*inv; q=np.cross(tv,e1); v=(q*d).sum(1)*inv; t=(e2*q).sum(1)*inv
        m=ok&(u>=-1e-7)&(v>=-1e-7)&(u+v<=1+1e-7)&(t>1e-6)
        out[i,m]=t[m]
    return out
def near(V,T,lo,hi):
    c=V[T]; mn=c.min(1); mx=c.max(1)
    return T[(mx>=lo).all(1)&(mn<=hi).all(1)]
