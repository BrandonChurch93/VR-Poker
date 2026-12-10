import sys; sys.path.insert(0,'out/work/men/b5762')
from opt2 import *
import numpy as np
from scipy.optimize import linprog
def vec(ls,pls):
    out=[]
    for k,a,b,pl in U:
        if pl not in pls: continue
        ya=yawof(a,ls); yb=yawof(b,ls)
        for w in 'RL': out.append(dist(rot(a['u'][w],a['C'],ya),rot(b['u'][w],b['C'],yb)))
    return np.array(out)
def slp(x,mk,pls,cap,iters=14,trust=0.01):
    x=np.array(x,float); n=len(x)
    for it in range(iters):
        d0=vec(mk(x),pls); act=np.where(d0>d0.max()-6)[0]
        G=np.zeros((len(act),n)); h=1e-4
        for j in range(n):
            y=x.copy(); y[j]+=h; G[:,j]=(vec(mk(y),pls)[act]-d0[act])/h
        # min t : d0+G dx <= t ; sum dx = 0 ; bounds
        c=np.zeros(n+1); c[-1]=1
        A=np.hstack([G,-np.ones((len(act),1))]); bnd=[(max(-trust,-x[j]),min(trust,(cap-x[j]) if cap else trust)) for j in range(n)]+[(None,None)]
        r=linprog(c,A_ub=A,b_ub=-d0[act],A_eq=[[1]*n+[0]],b_eq=[0],bounds=bnd)
        xn=x+r.x[:n]; dn=vec(mk(xn),pls).max()
        if dn<d0.max()-1e-5: x=xn
        else: trust/=2
        print(it,'%.4f'%min(dn,d0.max()),[round(v,4) for v in x],flush=True)
        if trust<1e-5: break
    return x
RISE=[0.0633,0.0638,0.0644,0.0643,0.1462,0.15,0.1492,0.1492,0.1496]; FALL=[0.1956,0.166,0.1884,0.1675,0.0665,0.0645,0.0761,0.0754]
f=slp(FALL,lambda x: Lists(list(x),RISE),('afterBack','rest'),None)
r=slp(RISE,lambda x: Lists(FALL,list(x)),('beforeGrab','rest'),0.15)
print('FALL',[round(v,5) for v in f]); print('RISE',[round(v,5) for v in r])
