#!/usr/bin/env python3
"""parts_painted_trial.py: a PROOF TOOL, never part of a build (B3406 (2)). Writes a copy of a head file under /tmp in which COLOR_0
of every vertex of the draw head whose _PART is one of --parts is set to --colour (the bytes of that array alone, in place). A still
of the copy against a still of the file itself shows which px the page draws from those parts: the px that change.

    python3 -B parts_painted_trial.py --glb IN.glb --parts 3,4,5 --colour 0,1,0 --out /tmp/x/OUT.glb

    python3 -B parts_painted_trial.py --line-of BASE.png --painted PAINTED.png [--box 700,515,885,615] [--over 8]
        the dark px of the line above the tooth tops of BASE (line_above_the_tooth_tops.py's px) that differ in PAINTED by more than
        --over in a channel, and those that do not."""
import argparse, hashlib, json, os, struct, subprocess, sys, tempfile
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
ap = argparse.ArgumentParser(); ap.add_argument('--glb'); ap.add_argument('--parts', default='3,4,5'); ap.add_argument('--colour', default='0,1,0'); ap.add_argument('--out'); ap.add_argument('--line-of'); ap.add_argument('--painted'); ap.add_argument('--box', default='700,515,885,615'); ap.add_argument('--over', type=float, default=8); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
if a.line_of:
    from PIL import Image
    t = tempfile.mktemp(suffix='.json'); subprocess.run([sys.executable, '-B', os.path.join(HERE, 'line_above_the_tooth_tops.py'), '--still', a.line_of, '--box', a.box, '--out', t], capture_output=True, text=True, check=True); L = json.load(open(t)); os.remove(t)
    A = np.asarray(Image.open(a.line_of).convert('RGB')).astype(float); P = np.asarray(Image.open(a.painted).convert('RGB')).astype(float); lum = A @ np.array([0.2126, 0.7152, 0.0722]); ch = same = 0; cc = set(); cs = set()
    for c in L['columns']:
        for y in range(c['toothsTopY'] - L['pxReadAboveTheTop'], c['toothsTopY']):
            if lum[y, c['x']] >= L['darkIsLumUnder']: continue
            if np.abs(A[y, c['x']] - P[y, c['x']]).max() > a.over: ch += 1; cc.add(c['x'])
            else: same += 1; cs.add(c['x'])
    print(json.dumps(dict(base=dict(file=os.path.basename(a.line_of), sha256=sha(a.line_of)), painted=dict(file=os.path.basename(a.painted), sha256=sha(a.painted)), linesDarkPx=L['linesDarkPx'], columnsWithALine=L['columnsWithALine'], pxThatChangeWithThePaint=ch, inColumns=len(cc), pxThatDoNotChange=same, inColumnsNot=len(cs), overAChannel=a.over))); sys.exit(0)
assert os.path.abspath(a.out).startswith('/tmp/'), 'a trial is written under /tmp only'
raw = bytearray(open(a.glb, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; J = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
pr = J['meshes'][next(n for n in J['nodes'] if n.get('name') == 'head')['mesh']]['primitives'][0]
def view(i):
    ac = J['accessors'][i]; bv = J['bufferViews'][ac['bufferView']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[ac['type']]; dt = {5126: '<f4', 5121: 'u1', 5123: '<u2'}[ac['componentType']]; st = bv.get('byteStride') or n * np.dtype(dt).itemsize
    assert 'sparse' not in ac; return ac, b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0), n, dt, st
ac, off, n, dt, st = view(pr['attributes']['_PART']); part = np.array([np.frombuffer(raw, dt, 1, off + i * st)[0] for i in range(ac['count'])]).round().astype(int)
ac, off, n, dt, st = view(pr['attributes']['COLOR_0']); col = [float(v) for v in a.colour.split(',')]; top = {'<f4': 1.0, 'u1': 255, '<u2': 65535}[dt]; hit = np.nonzero(np.isin(part, [int(v) for v in a.parts.split(',')]))[0]
for i in hit: raw[off + i * st: off + i * st + 3 * np.dtype(dt).itemsize] = (np.array(col) * top).astype(dt).tobytes()
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True); open(a.out, 'wb').write(raw)
print(json.dumps(dict(read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), parts=a.parts, colour=col, verticesPainted=int(len(hit)), wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out)))))
