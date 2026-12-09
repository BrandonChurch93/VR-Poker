"""head_files_counts_against_the_files_bars.py: a head file's bytes, draws, points and triangles, read from the file's own JSON
chunk, beside the files' bars. It changes nothing.

    python3 -B second_builder/head_files_counts_against_the_files_bars.py --file NAME=tier,FILE.glb [--file ..] [--says ".."] --out r.json

tier is rough or film. A draw: one primitive of one mesh. Points: the sum of the count of each draw's POSITION accessor, each
accessor counted once. Triangles: the sum over the draws of the index accessor's count over 3 (mode 4 alone; another mode is
said). THE BARS (the standing ones, not this tool's): rough at most 14,000 triangles, 4 draws, 8,000 points; film at most 30,000
points, 10,000,000 B, 7 draws. json and struct alone.
"""
import argparse, json, struct, hashlib, os
BARS = dict(rough=dict(triangles=14000, draws=4, points=8000), film=dict(points=30000, bytes=10000000, draws=7))
ap = argparse.ArgumentParser(); ap.add_argument('--file', action='append', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True)
a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rows = []
for f in a.file:
    name, rest = f.split('=', 1); tier, path = rest.split(',', 1); assert tier in BARS, tier
    b = open(path, 'rb').read(); magic, ver, length = struct.unpack('<4sII', b[:12]); assert magic == b'glTF' and length == len(b), (magic, length, len(b))
    clen, ctype = struct.unpack('<II', b[12:20]); assert ctype == 0x4E4F534A; g = json.loads(b[20:20 + clen])
    draws = 0; tris = 0; seen = set(); points = 0; modes = {}; byMesh = []
    for m in g.get('meshes', []):
        for p in m['primitives']:
            draws += 1; mode = p.get('mode', 4); modes[str(mode)] = modes.get(str(mode), 0) + 1
            pa = p['attributes']['POSITION']
            if pa not in seen: seen.add(pa); points += g['accessors'][pa]['count']
            n = g['accessors'][p['indices']]['count'] if 'indices' in p else g['accessors'][pa]['count']
            if mode == 4: tris += n // 3
            byMesh.append(dict(mesh=m.get('name'), points=g['accessors'][pa]['count'], triangles=n // 3 if mode == 4 else None))
    got = dict(bytes=len(b), draws=draws, points=points, triangles=tris)
    over = {k: [got[k], v] for k, v in BARS[tier].items() if got[k] > v}
    rows.append(dict(name=name, tier=tier, file=os.path.basename(path), sha256=sha(path), **got, modes=modes, draw=byMesh, bars=BARS[tier], overABar=over))
    print(name, tier, got, 'bars', BARS[tier], 'over a bar', over)
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/head_files_counts_against_the_files_bars.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, files=rows)
json.dump(rep, open(a.out, 'w'), indent=1); json.load(open(a.out))
