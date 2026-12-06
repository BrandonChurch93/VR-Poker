"""brow_ridge.py <glb> <weights json> <face> [<face> ...]

Reads the brow's row the way the faces' owner's reader of merge 22 reads it (tests/faces.sheet-reader.ts,
measureBrowRidgeMeans): every point of the head, whatever its part, that stands in front of the ball's middle
less 10 mm, 10 to 68 mm out from the middle line and inside the painted brow's band over the ball's middle
(26 to 56 mm on Vince by his reader of the head's own picture; BROW_BAND_MM="lo,hi" sets another band).
The row is the mean of the three thirds' mean change in height, over the eyes' distance. Changes nothing.
"""
import json, os, sys, numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr
lo, hi = [float(v) / 1000.0 for v in os.environ.get('BROW_BAND_MM', '26,56').split(',')]
glb, wf = sys.argv[1:3]; W=json.load(open(wf)); g=mr.load(glb); h=g['head']; P=h['P']
ec={s:g['eyeball_'+s]['P'].mean(0)+np.array(g['eyeball_'+s]['node']['translation']) for s in 'LR'}; iod=np.linalg.norm(ec['L']-ec['R'])
for fn in sys.argv[3:]:
    Q=mr.posed(g,W[fn].get('shapes',W[fn])); o=[]
    for s,sg in (('L',1),('R',-1)):
        e=ec[s]; m=(P[:,2]>e[2]-0.01)&(P[:,1]>=e[1]+lo)&(P[:,1]<=e[1]+hi)&(P[:,0]*sg>0.010)&(P[:,0]*sg<0.068); ax=np.abs(P[m,0]); t=(ax-ax.min())/max(1e-6,ax.max()-ax.min()); d=(Q[m,1]-P[m,1])/iod
        th=[d[t<1/3].mean(), d[(t>=1/3)&(t<2/3)].mean(), d[t>=2/3].mean()]; o.append('%s mean %.4f (inner %.4f mid %.4f outer %.4f, %d pts)'%(s,np.mean(th),*th,m.sum()))
    print(fn,'|',' | '.join(o))
