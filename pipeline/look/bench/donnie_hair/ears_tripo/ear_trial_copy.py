"""A TRIAL COPY of a head file its builder bound with an ear piece: the piece's changed index rows and moved points written in place, nothing else touched.

    python3 -B ear_trial_copy.py <his bound head.glb> <the piece as he bound it .npz> <the piece changed .npz> <out.glb>

For reading a change to a piece on the builder's own file before he binds it (B1359 (3): Sal's rough on 622d6839; B1372 (3): on 2853673f). The piece's points
must stand in his file in one run, in the piece's own order and at the piece's own places (asserted; the run is found by the piece's first point: the last
points of the head mesh in 622d6839, points 6060 to 6814 of 6,954 in 2853673f); a changed triangle is found among the rows that stand wholly on that run, by
its three points and winding (a row his unwrapping gave other points is not found: said as an error). A triangle taken out of the changed piece is not
handled here (both pieces must have the same number of rows). Bytes stay the same.
"""
import sys, json, numpy as np
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
src, pre, new, dst = sys.argv[1:5]; J,B=g.load(src); pr=[m for m in J['meshes'] if m['name'].startswith('head')][0]['primitives'][0]; ia=pr['indices']; pa=pr['attributes']['POSITION']
I=g.acc(J,B,ia).copy(); P=g.acc(J,B,pa).copy(); A=np.load(pre,allow_pickle=True); N=np.load(new,allow_pickle=True); ne=len(A['co']); T=I.reshape(-1,3)
n0=[int(h) for h in np.nonzero(np.abs(P-A['co'][0]).max(1)==0)[0] if h+ne<=len(P) and np.abs(P[h:h+ne]-A['co']).max()==0]; assert len(n0)==1, 'the piece as bound was not found in one run: %r' % n0
n0=n0[0]; own=np.nonzero(((T>=n0)&(T<n0+ne)).all(1))[0]; print(I.dtype, P.dtype, T.shape, 'the piece\'s first point', n0, 'rows wholly on it', len(own))
ch=np.nonzero((A['tri']!=N['tri']).any(1))[0]; rows=[]
for i in ch:
    old=sorted((A['tri'][i]+n0).tolist()); r=[int(k) for k in own if sorted(T[k].tolist())==old and k not in rows]
    # the twin of opposite winding: take the row with the same winding
    same=[k for k in r if any((np.roll(T[k],s)==A['tri'][i]+n0).all() for s in range(3))]; assert same, 'row %d of the piece is not in his file on the piece\'s own points' % i; k=same[0]; rows.append(k); T[k]=N['tri'][i]+n0; print('row',k,'<-',N['tri'][i].tolist())
mv=np.nonzero(np.abs(A['co']-N['co']).max(1)>0)[0]; P[n0+mv]=N['co'][mv]; print('points moved',mv.tolist())
g.put(J,B,ia,T.reshape(I.shape).astype(I.dtype)); g.put(J,B,pa,P.astype(np.float32)); g.save(dst,J,B)
