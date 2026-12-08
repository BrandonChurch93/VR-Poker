#!/usr/bin/env python3
"""no_piece.py <baked glb> <out glb>: the same file with every triangle of the mouth's piece (a corner in parts 1 to 5)
made to nothing in place (its three corners set to one point), so that a still drawn from it is the same still without
the piece. A tool of the proof (B1808 (5): the seen count is the px of the plain still that differ from this one);
written outside the tree and never shipped. Run in pipeline/mouth."""
import sys, struct
import numpy as np
sys.path.insert(0, ".")
import glbio  # noqa: E402

src, dst = sys.argv[1:3]
g, b = glbio.load(src); d = glbio.read_draw(g, b, "head"); acc = g["accessors"][d["prim"]["indices"]]; bv = g["bufferViews"][acc["bufferView"]]
dt = {5123: "<u2", 5125: "<u4"}[acc["componentType"]]; sz = np.dtype(dt).itemsize
raw = open(src, "rb").read(); jl = struct.unpack("<I", raw[12:16])[0]; off = 20 + jl + 8 + bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
idx = np.frombuffer(raw, dt, acc["count"], off).copy().reshape(-1, 3)
part = np.rint(np.asarray(d["attrs"]["_PART"]).ravel()).astype(int)
gone = np.isin(part[idx], (1, 2, 3, 4, 5)).any(1)
idx[gone] = idx[gone][:, :1]
out = bytearray(raw); out[off:off + acc["count"] * sz] = idx.astype(dt).tobytes(); open(dst, "wb").write(out)
print({"triangles": int(len(idx)), "madeToNothing": int(gone.sum()), "out": dst})
