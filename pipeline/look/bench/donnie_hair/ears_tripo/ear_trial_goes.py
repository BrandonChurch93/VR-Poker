"""A TRIAL COPY of a head file with named rows of the head mesh made idle (each row's three corners set to its first corner: it draws nothing), in place.

    python3 -B ear_trial_goes.py <his bound head.glb> <rows: 13334,13337,...> <out.glb>

For reading what a head triangle hides before its builder takes it out (Sal's film places L-A, R-A, R-B: head triangles left standing over the ear piece's
inside). Bytes and counts of the file stay; the rows are still in the file, so its triangle count reads the same: the count that would go is the rows named.
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
src, rows, dst = sys.argv[1:4]; rows = [int(v) for v in rows.split(',')]; J, B = g.load(src); pr = [m for m in J['meshes'] if m['name'].startswith('head')][0]['primitives'][0]; I = g.acc(J, B, pr['indices']).copy(); T = I.reshape(-1, 3); was = T[rows].tolist(); T[rows] = T[rows][:, :1]
g.put(J, B, pr['indices'], T.reshape(I.shape).astype(I.dtype)); g.save(dst, J, B); print(json.dumps(dict(tool='ear_trial_goes.py', file=os.path.basename(src), rowsMadeIdle=rows, theirPoints=was, out=os.path.basename(dst), bytes=os.path.getsize(dst))))
