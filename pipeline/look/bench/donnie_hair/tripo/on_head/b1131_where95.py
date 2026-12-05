import numpy as np, sys, json
sys.dont_write_bytecode=True; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/look/bench/donnie_hair/tripo')
from tripo_hair_fit import Surface
B='/tmp/tripo/hair/b1111/'; mm=529.262; F=json.load(open(B+'frames.json')); out={}
def place(p):   # p: in his head file's own frame, m: x his left, y up from the eye line, z forward
    x,y,z=p; side='his left' if x>0 else 'his right'
    if z>0.0 and y>0.03: return 'front hairline over the brow, '+side
    if z>-0.03 and y<=0.03: return 'sideburn and temple before the ear, '+side
    if y>0.03: return 'hairline at the temple above the ear, '+side
    if y>-0.06: return 'behind the ear and the back of the head, '+side
    return 'nape and the hanging locks below it, '+side
for t in ('film','rough'):
    f=F['donnie.'+t]; s=f['s']; R=np.array(f['R']); tt=np.array(f['t']); z=np.load('/tmp/tripo/out/hair/donnie_hair.%s.npz'%t); co=z['co'].astype(np.float64); r=int(z['trianglesBeforeTheRim']); tri=z['tri'].reshape(-1,3)
    sk=np.load(B+'donnie.scalpw.%s.npz'%t); Sf=Surface(sk['co']*mm,sk['tri'],True); d0=Sf.nearest(co*mm)[2]
    hair=np.zeros(len(co),bool); hair[tri[:r].ravel()]=True
    e=np.sort(np.concatenate([tri[:r][:,[0,1]],tri[:r][:,[1,2]],tri[:r][:,[2,0]]]),axis=1); u,c=np.unique(e,axis=0,return_counts=True); edge=np.zeros(len(co),bool); edge[u[c==1].ravel()]=True
    under=hair&(d0<0); P=s*(co@R.T)+tt; print(t,'under',int(under.sum()),'on the edge',int((under&edge).sum()),'depth mm 50/95/most',np.percentile(-d0[under],[50,95]).round(2),(-d0[under]).max().round(2), 'box',P[hair].min(0).round(3),P[hair].max(0).round(3))
    pl=np.array([place(p) for p in P]); res={}
    for k in sorted(set(pl[under])):
        m=under&(pl==k); res[k]=dict(points=int(m.sum()),onTheEdge=int((m&edge).sum()),deepest_mm=round(float((-d0[m]).max()),2),middle_mm=round(float(np.median(-d0[m])),2),over1mm=int((m&(d0<-1)).sum()),box_m=[P[m].min(0).round(3).tolist(),P[m].max(0).round(3).tolist()]); print('  ',k,res[k])
    out[t]=dict(pointsUnderTheScalp=int(under.sum()),ofThemOnTheEdge=int((under&edge).sum()),deeperThan1mm=int((under&(d0<-1)).sum()),deepest_mm=round(float((-d0[under]).max()),2),byPlace=res)
out['places']="by the point's place in his head file's own frame (m; x his left, y up from the eye line, z forward), the first that holds: front hairline z > 0 and y > 0.03; sideburn and temple z > -0.03 and y <= 0.03; hairline at the temple above the ear y > 0.03; behind the ear and back y > -0.06; nape and hanging locks all else"
json.dump(out,open('/tmp/tripo/hair/b1131/donnie.under_the_scalp.places.json','w'),indent=1)
