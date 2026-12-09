import sys, numpy as np
sys.argv=[sys.argv[0],sys.argv[1]]
src=open('/tmp/vh/rim.py').read().split("Ts=P[I[tc==skin]]")[0]
exec(src)
Ts=P[I[tc==skin]]
for r in order[2:6]:
    pts=np.where(comp==r)[0]; pts=pts[np.isin(pts,np.unique(I))]
    if len(pts)<60 or len(pts)>130: continue
    d=closest(P[pts],Ts)
    print('shell of %d points, box x %.0f..%.0f: over the skin mm: min %.2f median %.2f max %.2f; points over it by 0.5 mm or more %d'%(len(pts),P[pts,0].min(),P[pts,0].max(),d.min(),np.median(d),d.max(),(d>0.5).sum()))
