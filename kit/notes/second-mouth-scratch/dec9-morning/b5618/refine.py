# SCRATCH refine.py: the flat camera's 8 numbers refined on base and rr1's drawn edges alone (columns 136 to 254), rr2 kept out; then, with 3 more numbers, a camera with depth.
import sys; sys.path.insert(0,"/tmp/s109")
import numpy as np, json; from edgesum import *
from scipy.optimize import minimize
cols=np.arange(X0,X0+125); fit=(cols>=136)&(cols<=254)
def proj(p,P):
    if len(p)==8: return project(p,P)
    w=1.0+P@p[8:11]*1e-3; return np.c_[(P@p[0:3])/w+p[3], (P@p[4:7])/w+p[7]]
def E(p,k): return edge(proj(p,pts(G[k]["v"])),cols)
def cost(p,kinds=("base","rr1"),m=0.03):
    c=0.0
    for k in kinds:
        e=E(p,k)[fit]; d=D[k][fit]; h=np.where(e<d+m,d+m-e,np.where(e>d+1-m,e-(d+1-m),0.0)); c+=h.sum()
    return c
def miss(p,k): return int((rows(E(p,k))[fit]!=D[k][fit]).sum())
cams=np.load("cams.npy"); out=[]
for i in range(6):
    p=cams[i].copy()
    for rep in range(3):
        s=minimize(cost,p,method="Powell",options={"xtol":1e-5,"ftol":1e-7,"maxiter":4000}); p=s.x
    out.append(p); print("flat %d: cost %.3f; differ of 119: base %d rr1 %d | kept out rr2 %d"%(i,cost(p),miss(p,"base"),miss(p,"rr1"),miss(p,"rr2")),flush=True)
best=min(out,key=cost)
for i in range(3):
    p=np.r_[out[i],0,0,0]
    for rep in range(3):
        s=minimize(cost,p,method="Powell",options={"xtol":1e-5,"ftol":1e-7,"maxiter":6000}); p=s.x
    out.append(p); print("depth %d: cost %.3f; differ of 119: base %d rr1 %d | kept out rr2 %d | %s"%(i,cost(p),miss(p,"base"),miss(p,"rr1"),miss(p,"rr2"),np.round(p[8:],4).tolist()),flush=True)
np.save("/tmp/s109/cams2.npy",np.array([np.r_[p,[0,0,0]] if len(p)==8 else p for p in out]))
