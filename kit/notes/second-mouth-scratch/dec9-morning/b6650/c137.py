#!/usr/bin/env python3
# c137.py <the same eight arguments as c135.py>
# B6650, after c136: by file. Writes nothing. c136 found 466 rows of the base's and of the trial's head with a stored normal
# of length 0. This tool reads whether the fit's input (the scratch head; its stored normals are the other input's by c131)
# holds a normal of length 0 at those places, and where the rows stand. It runs c134.py's lines as c136 does.
import sys
SC = open('/tmp/l99/c134.py').read().split('\n')
a4 = [k for k, s in enumerate(SC) if s.strip() == 'import sys'][0]; b4 = [k for k, s in enumerate(SC) if s.startswith('a3 = ')][0]
exec('\n'.join(SC[a4:b4]))
del lines[:]
zb = np.linalg.norm(np.asarray(hd['N'], dtype=float), axis=1) < 1e-6
raw = open(sys.argv[8], 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J2 = json.loads(raw[20:20 + jl]); BIN2 = raw[20 + jl + 8:]
ndi = [q for q in J2['nodes'] if q.get('name') == 'head' and 'mesh' in q][0]; pi = J2['meshes'][ndi['mesh']]['primitives'][0]
PI = acc2(pi['attributes']['POSITION']); RI = acc2(pi['attributes']['NORMAL']); zi = np.linalg.norm(RI, axis=1) < 1e-6
tI = cKDTree(PI); at = 0; atz = 0
for i in np.where(zb)[0]:
    c = tI.query_ball_point(P0[i], 1e-6)
    if c:
        at += 1
        if all(zi[j] for j in c): atz += 1
Z = P0[zb] * 1000; used = int(np.isin(np.asarray(tri), np.where(zb)[0]).any(axis=1).sum())
out('THE 466 ROWS OF LENGTH 0: the fit\'s input has %d head rows of length 0 of its %d; of the base\'s 466 rows, an input row stands at the same rest place at %d, and every input row there is of length 0 at %d. Where they stand at rest, in mm: x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f. Triangles of the base\'s head that use one: %d of %d' % (
    int(zi.sum()), len(RI), at, atz, Z[:, 0].min(), Z[:, 0].max(), Z[:, 1].min(), Z[:, 1].max(), Z[:, 2].min(), Z[:, 2].max(), used, len(tri)))
done()
