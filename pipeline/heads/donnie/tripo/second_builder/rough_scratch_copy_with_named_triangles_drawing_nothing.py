#!/usr/bin/env python3
# rough_scratch_copy_with_named_triangles_drawing_nothing.py (second builder; B5822 (2), second read).
# WHAT: writes a SCRATCH copy of a head file in which named triangles of the draw "head" draw nothing: the three index numbers of each
# named triangle are set to the first of the three (a triangle of one point). No point, normal, paint or shape is touched; the file's
# length stays the same. WHY: the lead asked for ONE rough draw at 13.3 and ONE from the seat, each with and without the triangles of
# area 0 at rest that my counts found at the front, and the count of px that differ. The copy is for a scratch still alone: it is no
# trial, no head file, and is named and laid nowhere. The tool refuses to write anywhere but under /dev/shm or /tmp.
#   python3 -B rough_scratch_copy_with_named_triangles_drawing_nothing.py --in HEAD.glb --json READ.json [--json READ2.json] --out /dev/shm/...glb
# --json: a proof of triangles_of_area_0_at_rest_what_stands_behind_their_px.py; the triangles are every numberInTheHeadDraw in it
# (the number is the triangle's place in the head draw's index list, in the file's order, from 0). More than one --json: all of them.
import argparse, hashlib, json, os, struct
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--json', action='append', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
out = os.path.realpath(a.out)
if not (out.startswith('/dev/shm/') or out.startswith('/tmp/')): raise SystemExit('refused: the copy is scratch and goes under /dev/shm or /tmp alone')
T = set()
for p in a.json:
    for st in json.load(open(p))['states'].values():
        for per in st.values():
            for e in per.values():
                for t in e['trianglesThatMakeThem']: T.add(int(t['numberInTheHeadDraw']))
f = bytearray(open(a.inp, 'rb').read()); jl = struct.unpack('<I', f[12:16])[0]; g = json.loads(bytes(f[20:20 + jl])); b0 = 20 + jl + 8
heads = [m for m in g['meshes'] if m['name'] == 'head']
if len(heads) != 1 or len(heads[0]['primitives']) != 1: raise SystemExit('not one draw named head')
A = g['accessors'][heads[0]['primitives'][0]['indices']]; bv = g['bufferViews'][A['bufferView']]
dt = {5123: '<u2', 5125: '<u4'}[A['componentType']]; o = b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0)
idx = np.frombuffer(bytes(f), dtype=dt, count=A['count'], offset=o).copy().reshape(-1, 3)
if max(T) >= len(idx): raise SystemExit('a number past the draw')
for t in sorted(T): idx[t, 1] = idx[t, 0]; idx[t, 2] = idx[t, 0]
raw = idx.reshape(-1).astype(dt).tobytes(); f[o:o + len(raw)] = raw
open(out, 'wb').write(bytes(f))
sha = lambda b: hashlib.sha256(bytes(b)).hexdigest()
print(json.dumps(dict(inSha256=sha(open(a.inp, 'rb').read()), outSha256=sha(f), out=out, bytes=len(f), trianglesOfTheHeadDraw=len(idx), trianglesMadeToDrawNothing=len(T), numbers=sorted(T))))
