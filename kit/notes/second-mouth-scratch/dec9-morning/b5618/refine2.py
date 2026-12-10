# SCRATCH refine2.py: one more try of the sum's camera, with depth (3 more numbers, scaled), on base and rr1's drawn edges alone; rr2 kept out. Then the check's three things by every camera found.
import sys; sys.path.insert(0,"/tmp/s109")
import numpy as np, json; from edgesum import *
from refine import proj, E, cost, miss, fit, cols
from scipy.optimize import minimize
cams=np.load("cams2.npy"); SC=np.array([0.01,0.01,0.01,0.3,0.01,0.01,0.01,0.3,0.3,0.3,0.3])
res=[]
for i in (1,2,3,5):
    p0=cams[i].copy(); f=lambda u: cost(p0+u*SC)
    u=np.zeros(11)
    for rep in range(4):
        s=minimize(f,u,method="Nelder-Mead",options={"xatol":1e-4,"fatol":1e-6,"maxiter":3000,"initial_simplex":np.vstack([u]+[u+np.eye(11)[j]*(1.0 if rep==0 else 0.3) for j in range(11)])}); u=s.x
    p=p0+u*SC; res.append(p); print("depth from flat %d: cost %.3f (flat %.3f); differ of 119: base %d rr1 %d | kept out rr2 %d | depth numbers %s"%(i,cost(p),cost(p0),miss(p,"base"),miss(p,"rr1"),miss(p,"rr2"),np.round(p[8:],3).tolist()),flush=True)
np.save("cams3.npy",np.array(res))
print("the check at 0.5 mm as built (rr2 drawn: level run 9 at x 204 to 212; 5 low points; points of 4 columns or fewer: x 189, and x 234 to 237):")
for nm,cs in (("flat",cams[:6]),("depth",res)):
    for p in cs:
        ft=feats(rows(E(p,"rr2"))); print("  %s camera: level run %d %s; low points %d; points %s"%(nm,ft["levelRun"],ft["runAt"],ft["lowPoints"],ft["points4"]))
