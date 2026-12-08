"""front and side maps of his cut surface (points splat, 0.5 mm a pixel): depth z, kind, colour; saved as npz"""
import numpy as np, sys, json, struct
sys.path.insert(0, '/tmp/fit'); import glbio
from PIL import Image
J, B = glbio.load('/tmp/tripo/w2/source.glb'); pr = J['meshes'][0]['primitives'][0]
P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(np.float64) * 1000; T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64)
UV = glbio.acc(J, B, pr['attributes']['TEXCOORD_0'])
N = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(np.float64)
# the kinds: of the file's triangles; the source keeps a subset in the file's order
kind_all = np.load('/tmp/tripo/donnie.kinds.tri.npz')['kind']
keep = ~np.isin(kind_all, [7, 8, 9])
# tripo_cut keeps the largest joined piece of the kept: recover by count
print('kept by kind', keep.sum(), 'source triangles', len(T))
np.save('/tmp/fit/src_P.npy', P.astype(np.float32)); np.save('/tmp/fit/src_T.npy', T.astype(np.int32)); np.save('/tmp/fit/src_N.npy', N.astype(np.float32)); np.save('/tmp/fit/src_UV.npy', UV)
