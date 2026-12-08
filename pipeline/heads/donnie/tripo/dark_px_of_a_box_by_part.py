#!/usr/bin/env python3
"""dark_px_of_a_box_by_part.py: which part of the head file draws each px of an eye's box, and whether that px is dark (a READER).

    python3 -B trace_box.py --still S.png --glb HEAD.glb --box x0,y0,x1,y1 --out T.json      (once for each eye's box)
    python3 -B dark_px_of_a_box_by_part.py --glb HEAD.glb --trace left=TL.json --trace right=TR.json [--disc-to 23] [--out J.json]

A px is dark as in dark_px_of_a_box.py and read_eye_ring.py's darkPxOfTheBox: r under 115 and g under 95 (of 255), read from the
still's own colour as trace_box.py wrote it. The part is the draw that held_px_trace.py says is nearest the camera at that px:
  disc        an eyeball's triangle whose three points all stand within --disc-to degrees of the bulge's top
  discsEdge   an eyeball's triangle with some points within and some beyond
  white       an eyeball's triangle wholly beyond
  head        the head's skin (lids, lashes, corners)
discBehindTheHead: the px of 'head' where the first eyeball triangle behind the skin faces the camera and is a disc's: the disc's px the
lids stand before. They are counted above and below the middle row (the median row) of the disc's seen px. discInThePicture is the
disc's seen px and these together. Give trace_box.py a box that holds the whole disc for that.
The bulge's top is the eyeball's point farthest from its own middle. It changes nothing. What it cannot say: why a disc's px is not
dark (a light's glint or the paint), nor how the eye looks.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--trace', action='append', required=True); ap.add_argument('--disc-to', type=float, default=23.0); ap.add_argument('--out'); a = ap.parse_args()
J, B = glbio.load(a.glb); ang = {}
for name in ('eyeball_L', 'eyeball_R'):
    nd = next(n for n in J['nodes'] if n.get('name') == name); pr = J['meshes'][nd['mesh']]['primitives'][0]
    P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); r = np.linalg.norm(P, axis=1); f = P[np.argmax(r)] / r.max(); ang[name] = np.degrees(np.arccos(np.clip(P @ f / r, -1, 1))); tri = globals().setdefault('tri', {}); tri[name] = np.asarray(glbio.acc(J, B, pr['indices'])).reshape(-1, 3)
eyes = {}
for t in a.trace:
    eye, path = t.split('=', 1); d = json.load(open(path)); c = {}; draws = set(); seenRows = []; behind = []
    for p in d['px']:
        R, G = p['colour'][0], p['colour'][1]; q = p['drawnByThatRule']; part = q['draw'] if q else 'nothing'
        if q and q['draw'].startswith('eyeball'):
            draws.add(q['draw']); v = ang[q['draw']][q['points']]; part = 'disc' if v.max() <= a.disc_to else ('discsEdge' if v.min() <= a.disc_to else 'white')
        e = c.setdefault(part, dict(px=0, dark=0)); e['px'] += 1; e['dark'] += int(R < 115 and G < 95)
        if part == 'disc': seenRows.append(p['at'][1])
        if part == 'head':
            b = next((b for b in p.get('behindIt') or [] if b['draw'].startswith('eyeball')), None)
            if b and b['faces'] == 'front' and ang[b['draw']][tri[b['draw']][b['triangleRow']]].max() <= a.disc_to: behind.append((p['at'][1], b['mmBehindTheNearest'], int(R < 115 and G < 95)))
    mid = float(np.median(seenRows)) if seenRows else None
    hid = dict(px=len(behind), dark=sum(k for *_, k in behind), aboveTheSeenDiscsMiddleRow=sum(1 for y, *_ in behind if mid is not None and y < mid), atOrBelowIt=sum(1 for y, *_ in behind if mid is not None and y >= mid),
               medianMmBehindTheSkin=round(float(np.median([m for _, m, _ in behind])), 2) if behind else None)
    eyes[eye] = dict(trace=os.path.basename(path), pxRead=len(d['px']), eyeballDraws=sorted(draws), darkPx=sum(e['dark'] for e in c.values()), parts=c, discBehindTheHead=hid,
                     discInThePicture=c.get('disc', dict(px=0))['px'] + hid['px'], discsSeenShare=round(c.get('disc', dict(px=0))['px'] / max(1, c.get('disc', dict(px=0))['px'] + hid['px']), 3), still=d.get('still'))
out = dict(tool='pipeline/heads/donnie/tripo/dark_px_of_a_box_by_part.py', head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()), darkIs='r under 115 and g under 95 of 255', discToDeg=a.disc_to, eyes=eyes)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
for eye, e in eyes.items(): print(eye, 'dark', e['darkPx'], 'of', e['pxRead'], {k: (v['px'], v['dark']) for k, v in sorted(e['parts'].items())}, 'disc behind the head', e['discBehindTheHead'], 'disc in the picture', e['discInThePicture'], 'seen share', e['discsSeenShare'])
