#!/usr/bin/env python3
"""trace_box.py: held_px_trace.py over every px of a box of one still, in parts of 6000 px, joined into one json (a READER's helper).

    python3 trace_box.py --still S.png --glb HEAD.glb --box x0,y0,x1,y1 --out T.json

x1 and y1 are not traced. The output is held_px_trace.py's own, its px lists joined; it changes nothing and judges nothing."""
import argparse, json, os, subprocess, sys
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--box', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
D = os.path.dirname(os.path.abspath(__file__)); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; px = [(x, y) for y in range(y0, y1) for x in range(x0, x1)]; out = None; part = a.out + '.part.json'
for i in range(0, len(px), 6000):
    r = subprocess.run([sys.executable, os.path.join(D, 'held_px_trace.py'), '--still', a.still, '--glb', a.glb, '--px', ';'.join('%d,%d' % p for p in px[i:i + 6000]), '--out', part], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr[-800:])
    d = json.load(open(part))
    if out is None: out = d
    else: out['px'] += d['px']
os.remove(part); json.dump(out, open(a.out, 'w')); print(a.out, len(out['px']), 'px traced')
