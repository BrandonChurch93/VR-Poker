import sys; sys.path.insert(0,'.')
import numpy as np, glbio, json, struct
# flip.py <baked glb> <out glb> <row,row,...>: turns the named triangles of the head's draw over (swaps two of their corners) in place, nothing else
src,dst,rows=sys.argv[1:4]; rows=[int(r) for r in rows.split(',')]
g,b=glbio.load(src); d=glbio.read_draw(g,b,'head'); acc=g['accessors'][d['prim']['indices']]; bv=g['bufferViews'][acc['bufferView']]
ct=acc['componentType']; dt={5123:'<u2',5125:'<u4'}[ct]; sz=np.dtype(dt).itemsize
raw=open(src,'rb').read(); jl=struct.unpack('<I',raw[12:16])[0]; bin0=20+jl+8
off=bin0+bv.get('byteOffset',0)+acc.get('byteOffset',0)
idx=np.frombuffer(raw,dt,acc['count'],off).copy(); assert (idx==np.asarray(d['idx']).ravel()).all()
for r in rows: idx[3*r+1],idx[3*r+2]=idx[3*r+2],idx[3*r+1]; print('row',r,'now',idx[3*r:3*r+3].tolist())
out=bytearray(raw); out[off:off+acc['count']*sz]=idx.tobytes(); open(dst,'wb').write(out)
