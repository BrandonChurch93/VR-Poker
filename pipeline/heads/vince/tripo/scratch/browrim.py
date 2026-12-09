import sys, numpy as np
from collections import Counter
sys.argv=[sys.argv[0],sys.argv[1]]
src=open('/tmp/vh/rim.py').read().split("Ts=P[I[tc==skin]]")[0]
exec(src)
Ts=P[I[tc==skin]]
for r in order[2:8]:
    pts=np.where(comp==r)[0]; pts=pts[np.isin(pts,np.unique(I))]
    if len(pts)<60 or len(pts)>1400: continue
    if not (P[pts,0].min()>-110 and P[pts,0].max()<110 and (abs(P[pts,0]).min()>10)): continue
    T=I[np.isin(I[:,0],pts)]
    e=Counter()
    for t in T:
        for a,b in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])): e[(min(a,b),max(a,b))]+=1
    rim=sorted({i for k,c in e.items() if c==1 for i in k})
    d=closest(P[rim],Ts)
    o=np.argsort(-d)
    print('shell of %d points, x %.0f..%.0f: open rim %d points: over the skin mm min %.2f median %.2f max %.2f; over by 0 or more: %d'%(len(pts),P[pts,0].min(),P[pts,0].max(),len(rim),d.min(),np.median(d),d.max(),(d>=0).sum()))
    for j in o[:8]: print('   rim point at mm',P[rim[j]].round(1),'over the skin %.2f'%d[j])
