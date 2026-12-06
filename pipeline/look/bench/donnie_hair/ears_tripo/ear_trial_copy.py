"""A TRIAL COPY of a head file its builder bound with an ear piece: the piece's changed index rows and moved points written in place, nothing else touched.

    python3 -B ear_trial_copy.py <his bound head.glb> <the piece as he bound it .npz> <the piece changed .npz> <out.glb>

For reading a change to a piece on the builder's own file before he binds it (B1359 (3): Sal's rough on 622d6839). The piece must be the last points of the
head mesh in his file, in the piece's own order and at the piece's own places (asserted); its triangles are found among the last len(tri) rows by their three
points and winding. A triangle taken out of the changed piece is not handled here (both pieces must have the same number of rows). Bytes stay the same.
"""
import sys, json, numpy as np
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
src, pre, new, dst = sys.argv[1:5]; J,B=g.load(src); pr=[m for m in J['meshes'] if m['name'].startswith('head')][0]['primitives'][0]; ia=pr['indices']; pa=pr['attributes']['POSITION']
I=g.acc(J,B,ia).copy(); P=g.acc(J,B,pa).copy(); A=np.load(pre,allow_pickle=True); N=np.load(new,allow_pickle=True); ne=len(A['co']); n0=len(P)-ne; T=I.reshape(-1,3); print(I.dtype, P.dtype, T.shape, n0)
assert np.abs(P[n0:]-A['co']).max()==0
ch=np.nonzero((A['tri']!=N['tri']).any(1))[0]; rows=[]
for i in ch:
    old=sorted((A['tri'][i]+n0).tolist()); r=[k for k in range(len(T)-len(A['tri']),len(T)) if sorted(T[k].tolist())==old and k not in rows]
    # the twin of opposite winding: take the row with the same winding
    same=[k for k in r if any((np.roll(T[k],s)==A['tri'][i]+n0).all() for s in range(3))]; k=same[0]; rows.append(k); T[k]=N['tri'][i]+n0; print('row',k,'<-',N['tri'][i].tolist())
mv=np.nonzero(np.abs(A['co']-N['co']).max(1)>0)[0]; P[n0+mv]=N['co'][mv]; print('points moved',mv.tolist())
g.put(J,B,ia,T.reshape(I.shape).astype(I.dtype)); g.put(J,B,pa,P.astype(np.float32)); g.save(dst,J,B)
