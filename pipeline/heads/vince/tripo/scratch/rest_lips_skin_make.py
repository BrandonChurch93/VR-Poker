#!/usr/bin/env python3
"""rest_lips_skin_make.py <placed film.glb> <out film.glb>: THE MAKE of rest_lips_skin_film.bars.txt as the sum's print fixes it
(rest_lips_skin_film.sum.print.txt): points 5798 and 5810 of the film's head draw, POSITION rows alone, each moved 0.15 mm down along the
proofs' eye's up (-0.011, 0.999, 0.034); no other byte. The placed file is opened for reading alone. Prints R2, R3 and R10."""
import hashlib, json, struct, sys
import numpy as np
src, dst = sys.argv[1:3]; PTS = (5798, 5810); UP = (-0.011, 0.999, 0.034); D = -0.00015
b = bytearray(open(src, 'rb').read()); placed = bytes(b)
assert hashlib.sha1(b'blob %d\0' % len(placed) + placed).hexdigest() == 'ce2108cbbc380eef25c1ad16bf692e433231bf95', 'not the placed film'
n = struct.unpack_from('<I', b, 12)[0]; j = json.loads(placed[20:20 + n]); bin0 = 20 + n + 8
m = j['meshes'][[x for x in j['nodes'] if x.get('name') == 'head'][0]['mesh']]['primitives'][0]
a = j['accessors'][m['attributes']['POSITION']]; bv = j['bufferViews'][a['bufferView']]
assert a['componentType'] == 5126 and a['type'] == 'VEC3' and 'sparse' not in a
st = bv.get('byteStride', 12); at = bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
P = np.array([struct.unpack_from('<3f', placed, at + i * st) for i in range(a['count'])], dtype=np.float32)
for p in PTS:
    old = P[p].copy(); new = (old.astype(np.float64) + D * np.array(UP)).astype(np.float32)
    others = [i for i in range(a['count']) if i != p and np.abs(P[i] - old).max() < 1e-6]
    assert not others, (p, others)                                  # R10
    for k in range(3): assert a['min'][k] < new[k] < a['max'][k]    # the accessor's own smallest and greatest stay
    struct.pack_into('<3f', b, at + p * st, *[float(x) for x in new])
    print('point %d: (%.6f, %.6f, %.6f) -> (%.6f, %.6f, %.6f) m; moved %.4f mm; row at bytes %d..%d of the file; others at its place: none' % (p, *old, *new, 1e3 * float(np.linalg.norm(new.astype(np.float64) - old.astype(np.float64))), at + p * st, at + p * st + 11))
open(dst, 'wb').write(b); made = bytes(b)
df = [i for i in range(len(made)) if made[i] != placed[i]]
rows = {(i - at) // st for i in df}
sha = lambda x: hashlib.sha256(x).hexdigest(); blob = lambda x: hashlib.sha1(b'blob %d\0' % len(x) + x).hexdigest()
print('placed: %d B, sha256 %s, blob %s' % (len(placed), sha(placed), blob(placed)))
print('made:   %d B, sha256 %s, blob %s' % (len(made), sha(made), blob(made)))
print('R2: bytes that differ: %d, at %d..%d of the file; all inside the POSITION rows of points %s; the JSON part equal: %s' % (len(df), df[0], df[-1], sorted(rows), made[:20 + n] == placed[:20 + n]))
print('R3: made %d B against 9,989,532 B: %+d B' % (len(made), len(made) - 9989532))
