# Runs build_props.py with every bmesh.ops.bevel call followed by a print of what the mesh holds then.
import sys, hashlib, struct, bmesh
i = sys.argv.index("--src"); SRC = sys.argv[i + 1]; del sys.argv[i:i + 2]
N = [0]
import os
OUTD = os.environ["ZZ_OUT"]; RUN = os.environ["ZZ_RUN"]
def sha(b): return hashlib.sha256(b).hexdigest()[:10]
def ZZ_BEVEL(bm, **kw):
    uv0 = bm.loops.layers.uv.active
    pre = b"".join(struct.pack("<2f", *l[uv0].uv) for f in bm.faces for l in f.loops) if uv0 else b""
    prev = b"".join(struct.pack("<3f", *v.co) for v in bm.verts)
    print(f"ZZ BEFORE call {N[0] + 1}: {len(bm.verts)} points {sha(prev)}, corner layer {'yes' if uv0 else 'no'}, corners to the bit {sha(pre)}")
    r = bmesh.ops.bevel(bm, **kw)
    N[0] += 1
    bm.verts.index_update(); bm.faces.index_update()
    uv = bm.loops.layers.uv.active
    vs = [tuple(v.co) for v in bm.verts]
    fs = [tuple(v.index for v in f.verts) for f in bm.faces]
    us = [tuple(tuple(l[uv].uv) for l in f.loops) for f in bm.faces]
    pack = lambda rows: b"".join(struct.pack("<%df" % len(r), *r) for r in rows)
    rnd = lambda t, d=6: tuple(round(x, d) for x in t)
    h_v = sha(pack(vs))                                             # the points, in order, to the bit
    h_vset = sha(repr(sorted(rnd(v) for v in vs)).encode())          # the points as a set, 6 decimals
    h_f = sha(repr(fs).encode())                                     # the faces' point numbers, in order
    h_fset = sha(repr(sorted(tuple(sorted(rnd(vs[i]) for i in f)) for f in fs)).encode())  # the faces as a set of point sets
    h_u = sha(pack([sum(u, ()) for u in us]))                        # the picture corners, in order, to the bit
    h_u6 = sha(repr([[rnd(c) for c in u] for u in us]).encode())     # the picture corners, in order, 6 decimals
    h_fu = sha(repr(sorted(tuple(sorted((rnd(vs[i]), rnd(c, 4)) for i, c in zip(f, u))) for f, u in zip(fs, us))).encode())  # each face's (point, corner) pairs as a set
    open(f"{OUTD}/uv.{RUN}.{N[0]}.bin","wb").write(pack([sum(u, ()) for u in us]))
    print(f"ZZ BEVEL call {N[0]} (in {sys._getframe(1).f_code.co_name}): edges asked {len(kw.get('geom', []))}, segments {kw.get('segments')}; after it {len(vs)} points, {len(fs)} faces | points in order {h_v} | points as a set {h_vset} | faces in order {h_f} | faces as a set {h_fset} | corners in order to the bit {h_u} | corners in order at 6 decimals {h_u6} | faces with their corners as a set {h_fu}")
    return r
code = open(SRC).read().replace("bmesh.ops.bevel(", "ZZ_BEVEL(")
g = {"__name__": "__main__", "__file__": SRC, "ZZ_BEVEL": ZZ_BEVEL}
exec(compile(code, SRC, "exec"), g)
