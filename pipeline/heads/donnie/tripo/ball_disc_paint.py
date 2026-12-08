#!/usr/bin/env python3
"""ball_disc_paint.py: a TRIAL on a COPY of a head file under /tmp (B3147 (3): the pupil's disc reads flat black, 216 to 220 px
under Lum 20, in a rust-red iris, where the copy of F3 shows one dark brown disc with no px under Lum 20).
It writes the base colour (COLOR_0, linear) of the points of each eyeball's disc, ring by ring, and nothing else: no point of a
ball is moved (B1971), no normal, no row, no material value. The rings are those ball_rings.py prints: the angle of each point
off the pupil's middle, the pupil's middle being the mean of the points whose base colour's luminance is under 0.006 in the file
read (as eye_axis.py takes it).

  --middle r,g,b       the one point at 0 degrees (leave it out and it keeps its colour: the readers that find the pupil by
                       luminance under 0.006 then still find it)
  --pupil r,g,b        the rings over 0 and up to --pupil-to degrees (default 4.6)
  --disc r,g,b         the rings over --pupil-to and up to --disc-to degrees (default 20.5: film's ring at 20.0 and rough's at 20.1 are in, the next at 20.7 and 20.8 are not)
  --edge-times t       the disc's colour is multiplied by t at --disc-to, falling in a line from 1 at the ring before it (default 1)

Colours are linear, 0 to 1. Rings beyond --disc-to keep their colours.
IT CHANGES THE BALL'S PAINT AT REST: for a readers' sheet by lot only, named to no one, not to be landed without the lead's word.

    python3 -B ball_disc_paint.py --glb donnie-head.film.glb --pupil 0.05,0.03,0.03 --disc 0.2,0.1,0.1 --out /tmp/x/d.film.glb [--report r.json]

What it cannot say: what a px shows (a still and its readers say that).
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--middle'); ap.add_argument('--pupil', required=True); ap.add_argument('--disc', required=True)
ap.add_argument('--pupil-to', type=float, default=4.6); ap.add_argument('--disc-to', type=float, default=20.5); ap.add_argument('--edge-times', type=float, default=1.0)
ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
if not os.path.abspath(a.out).startswith('/tmp/'): sys.exit('copies go under /tmp only')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
col = lambda s: np.array([float(v) for v in s.split(',')])
J, B = glbio.load(a.glb); B = bytearray(B); said = {}
for name in ('eyeball_L', 'eyeball_R'):
    nd = next(n for n in J['nodes'] if n.get('name') == name); pr = J['meshes'][nd['mesh']]['primitives'][0]; ci = pr['attributes']['COLOR_0']
    P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); raw = np.asarray(glbio.acc(J, B, ci)); full = 65535.0 if raw.max() > 1.5 else 1.0; C = raw.astype(float) / full
    r = np.linalg.norm(P, axis=1); lum = C[:, :3] @ np.array([.2126, .7152, .0722]); f = P[lum < 0.006].mean(0); f /= np.linalg.norm(f)
    ang = np.round(np.degrees(np.arccos(np.clip(P @ f / np.maximum(r, 1e-12), -1, 1))), 1); N = C.copy(); rings = sorted(set(ang.tolist())); inDisc = [k for k in rings if a.pupil_to < k <= a.disc_to]
    for k in rings:
        m = ang == k
        if k == 0.0:
            if a.middle: N[m, :3] = col(a.middle)
        elif k <= a.pupil_to: N[m, :3] = col(a.pupil)
        elif k <= a.disc_to:
            t = 1.0 if (k != inDisc[-1] or len(inDisc) < 2) else a.edge_times
            N[m, :3] = col(a.disc) * t
    out = np.round(np.clip(N, 0, 1) * full).astype(raw.dtype) if full > 1 else N.astype(raw.dtype)
    glbio.put(J, B, ci, out); back = np.asarray(glbio.acc(J, B, ci)).astype(float) / full
    said[name] = dict(points=int(len(P)), pointsWhoseColourChanged=int((np.abs(back - C).max(1) > 0).sum()), pointsUnderLuminance0006After=int(((back[:, :3] @ np.array([.2126, .7152, .0722])) < 0.006).sum()),
                      rings=[dict(degOffThePupilsMiddle=k, points=int((ang == k).sum()), was=[round(float(v), 3) for v in C[ang == k, :3].mean(0)], now=[round(float(v), 3) for v in back[ang == k, :3].mean(0)]) for k in rings if k <= a.disc_to + 1.5])
glbio.save(a.out, J, bytes(B))
rep = dict(tool='pipeline/heads/donnie/tripo/ball_disc_paint.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), middle=a.middle, pupil=a.pupil, pupilToDeg=a.pupil_to, disc=a.disc, discToDeg=a.disc_to, edgeTimes=a.edge_times,
           balls=said, pointsMoved=0, changesTheBallsPaintAtRest=True, wrote=dict(file=a.out, sha256=sha(a.out), bytes=os.path.getsize(a.out)))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
for n, s in said.items(): print(n, 'changed', s['pointsWhoseColourChanged'], 'of', s['points'], 'under 0.006 after', s['pointsUnderLuminance0006After'], [(q['degOffThePupilsMiddle'], q['now']) for q in s['rings']])
print('wrote', a.out, rep['wrote']['sha256'], rep['wrote']['bytes'], 'B')
