#!/usr/bin/env python3
"""head_step.py: a TRIAL copy of a head file whose root node's own step is moved, and nothing else (no point, shape, picture or other node).

    python3 head_step.py --glb HEAD.glb --forward-mm 15 [--up-mm 0] [--out TRIAL.glb] [--report R.json]

The head file carries its own step at its root node (donnie_head, [0, 0, 72] mm on the head's bone: z is forward of the face, y up). This
writes a copy with --forward-mm added to z and --up-mm to y of that node's translation. For B1748 (4): the head tried 15 mm forward at its
seat. The copy is a trial outside the repo until ruled; the file's buffer is byte for byte the same, only the json's one node differs.
"""
import argparse, hashlib, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--forward-mm', type=float, required=True); ap.add_argument('--up-mm', type=float, default=0.0); ap.add_argument('--out'); ap.add_argument('--report'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbedit.load(a.glb); roots = [J['nodes'][i] for s in J['scenes'] for i in s['nodes']]; assert len(roots) == 1, 'one root node expected'
n = roots[0]; was = list(n.get('translation') or [0, 0, 0]); now = [was[0], was[1] + a.up_mm / 1000.0, was[2] + a.forward_mm / 1000.0]; n['translation'] = now
out = dict(tool='pipeline/heads/donnie/tripo/head_step.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), rootNode=n.get('name'), stepWasM=was, stepNowM=now, forwardMm=a.forward_mm, upMm=a.up_mm)
if a.out: glbedit.save(a.out, J, B); out['wrote'] = dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out))
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps(out))
