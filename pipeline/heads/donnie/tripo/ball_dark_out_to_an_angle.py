#!/usr/bin/env python3
"""ball_dark_out_to_an_angle.py: a TRIAL on a COPY of a head file under /tmp (B3322 (1): the dark disc is small against the copy of F3's;
B3037 (4): no darkening of the ball's vertex colour without a sheet by lot). It writes the base colour (COLOR_0) of some points of each
eyeball and nothing else: no point of a ball is moved (B1971), the disc keeps its bulge, no normal, no row, no material value.

    python3 -B ball_dark_out_to_an_angle.py --glb IN.glb [--disc-to 20.5] [--to-deg 26.5] [--ramp-to DEG] --out /tmp/x/OUT.glb [--report r.json]

WHY (MEASURED, disc_over_the_opening_print.py): with the eye aim off and the lids at rest the whole dark disc reads 26 to 28 px wide from
the seat (26.3, 1600x900) on both tiers; the copy of F3's reads 32 and 38 px wide inside openings of 44 and 53 px, ours 51 and 54 px.
The dark stands on the rings up to 20 or 21 degrees off the bulge's top; the bulge's slope runs to the white's colour at 25 or 26
degrees, and the next ring stands at 33 or 36 degrees.

WHAT IT DOES: the rings are the points at one angle (to 0.1 degree) off the bulge's top (the point farthest from the ball's middle).
Every ring beyond --disc-to and at or under --to-deg takes the colour of the last ring at or under --disc-to (its mean, as the file
holds it). Every other ring keeps its colour, so the paint runs from the dark to the white's colour between the last ring taken and
the next ring out (the drawer mixes the two along each triangle).
With --ramp-to R a ring between --to-deg and R takes a part of the dark, (R - its angle) / (R - to-deg), mixed with its own colour;
without it no ring beyond --to-deg changes (as the tool stood at 7b15bf1f).
With --colour r,g,b (linear, 0 to 1) both balls take that colour in place of each ball's own last ring's (the film's two balls hold
different colours on their last rings: 0.28,0.11,0.11 and 0.47,0.20,0.18).
IT CHANGES THE BALL'S PAINT AT REST: for a readers' sheet by lot only, named to no one, not to be landed without the lead's word.
What it cannot say: what a px shows (a still and its readers say that).
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--disc-to', type=float, default=20.5); ap.add_argument('--to-deg', type=float, default=26.5)
ap.add_argument('--ramp-to', type=float); ap.add_argument('--colour'); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
if not os.path.abspath(a.out).startswith('/tmp/'): sys.exit('copies go under /tmp only')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbio.load(a.glb); B = bytearray(B); said = {}
for name in ('eyeball_L', 'eyeball_R'):
    nd = next(n for n in J['nodes'] if n.get('name') == name); pr = J['meshes'][nd['mesh']]['primitives'][0]; ci = pr['attributes']['COLOR_0']
    P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); raw = np.asarray(glbio.acc(J, B, ci)); full = 65535.0 if raw.max() > 1.5 else 1.0
    r = np.linalg.norm(P, axis=1); mm = r * (1000.0 if r.max() < 1 else 1.0); top = int(np.argmax(r)); f = P[top] / r[top]
    ang = np.round(np.degrees(np.arccos(np.clip(P @ f / np.maximum(r, 1e-12), -1, 1))), 1); rings = sorted(set(ang.tolist()))
    last = max(k for k in rings if k <= a.disc_to); colour = raw[ang == last][:, :3].astype(float).mean(0)
    if a.colour: colour = np.array([float(v) for v in a.colour.split(',')]) * full
    take = [k for k in rings if a.disc_to < k <= a.to_deg]; N = raw.copy()
    for k in take: N[ang == k, :3] = np.round(colour).astype(raw.dtype) if full > 1 else colour.astype(raw.dtype)
    part = {k: (a.ramp_to - k) / (a.ramp_to - a.to_deg) for k in rings if a.ramp_to and a.to_deg < k < a.ramp_to}
    for k, w in part.items(): m = w * colour + (1 - w) * raw[ang == k, :3].astype(float); N[ang == k, :3] = np.round(m).astype(raw.dtype) if full > 1 else m.astype(raw.dtype)
    glbio.put(J, B, ci, N); back = np.asarray(glbio.acc(J, B, ci))
    said[name] = dict(points=int(len(P)), pointsWhoseColourChanged=int((np.abs(back.astype(float) - raw.astype(float)).max(1) > 0).sum()), discsLastRingDeg=last,
                      discsLastRingsColourLinear=[round(float(v) / full, 4) for v in colour], coloursOnThatRingDifferMost=round(float(np.ptp(raw[ang == last][:, :3].astype(float), axis=0).max() / full), 4),
                      rings=[dict(degOffTheBulgesTop=k, points=int((ang == k).sum()), mmFromTheBallsMiddle=round(float(mm[ang == k].mean()), 2), took=k in take, partOfTheDarkTaken=round(part.get(k, 1.0 if k in take else 0.0), 3),
                                  was=[round(float(v) / full, 3) for v in raw[ang == k, :3].astype(float).mean(0)], now=[round(float(v) / full, 3) for v in back[ang == k, :3].astype(float).mean(0)]) for k in rings if k <= 40])
glbio.save(a.out, J, bytes(B))
rep = dict(tool='pipeline/heads/donnie/tripo/ball_dark_out_to_an_angle.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), discToDeg=a.disc_to, toDeg=a.to_deg, rampToDeg=a.ramp_to, colourGivenLinear=a.colour,
           balls=said, pointsMoved=0, changesTheBallsPaintAtRest=True, wrote=dict(file=a.out, sha256=sha(a.out), bytes=os.path.getsize(a.out)))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
for n, s in said.items(): print(n, 'changed', s['pointsWhoseColourChanged'], 'of', s['points'], 'disc\'s last ring', s['discsLastRingDeg'], s['discsLastRingsColourLinear'], 'differ most', s['coloursOnThatRingDifferMost'], [(q['degOffTheBulgesTop'], q['mmFromTheBallsMiddle'], q['took']) for q in s['rings']])
print('wrote', a.out, rep['wrote']['sha256'], rep['wrote']['bytes'], 'B')
