#!/usr/bin/env python3
"""corner_pit.py: a READER (B4220 (5), B4217). The px beside each of the mouth's two corners on one still, named by the triangle the
page draws there, and how many of them are dark and drawn by the fitted mouth's piece (its hollow, gums, teeth, tongue seen between
the lips at the corner). It changes nothing and judges nothing.

    python3 -B second_builder/corner_pit.py --still NAME=S.png:FITTED.glb:TRACE_RIGHT.json:TRACE_LEFT.json [--still ...] [--dark 40] [--says "..."] --out r.json

WHY: blind readers of sheets m302, m303, m306 and m307 (the lead's B4217 and B4220 (5)): at the laugh's hold the picture-right corner
is a dark pit with one light px (cell x 287 to 296, y 84 to 89 = still x 867 to 876, y 524 to 529), alike in every lot.
THE CORNERS are lip_edge_bow.py's: of the head's own points put where the still's record says they stood (the node's place in the
room, the face's shapes at the record's weights, the camera), the loop where the lips' skin ends (the skin's points, _PART 0, that
share their rest place with a point of the mouth's piece); its point of greatest x at rest is the picture-right corner, of least x
the picture-left one. THE BOX at the picture-right corner, from the corner's px rounded (cx, cy): x from cx - 6 to cx + 3, y from
cy - 1 to cy + 4 (60 px; on the film head ecafd11e at the hold it is the readers' box); at the picture-left corner the same box
mirrored (x from cx - 3 to cx + 6). So the box goes with the corner when a head file moves it.
A px is DARK when its Lum (0.2126 R + 0.7152 G + 0.0722 B) is under --dark. WHAT A PX IS, by trace_box.py's trace of the same still
and fitted file and the _PART of the three vertices of its triangle (the join's pipeline/mouth: 0 skin, 1 upper teeth, 2 lower
teeth, 3 tongue, 4 gums, 5 hollow): "the head's skin" (the draw head, all 0), "the mouth's piece N" (the draw head, the greatest N;
another draw by its name), "nothing" (no triangle of the head file). THE ROW'S NUMBER: darkPxOfTheMouthsPiece. Beside it: the loop's
opening by the corner in px (in each px column of the box, the lowest px y of the loop's upper branch points and the highest of
its lower branch points within 1.5 px of the column; an opening = lower minus upper, over 0), read from the points alone."""
import argparse, collections, hashlib, json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import glbio
from PIL import Image
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); LUM = np.array([0.2126, 0.7152, 0.0722])
ap = argparse.ArgumentParser(); ap.add_argument('--still', action='append', required=True); ap.add_argument('--dark', type=float, default=40.0); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); o = ap.parse_args()
git = lambda *c: subprocess.run(['git', '-C', HERE] + list(c), capture_output=True, text=True).stdout
doc = dict(tool='pipeline/heads/donnie/tripo/second_builder/corner_pit.py', toolSha256=sha(os.path.abspath(__file__)), says=o.says, darkIsLumUnder=o.dark,
           checkout=dict(commit=git('rev-parse', 'HEAD').strip(), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').splitlines() if l.strip()])), stills={})
def corners(still, glb):
    rec = json.load(open(still + '.record.json')); assert rec['head']['sha256'] == sha(glb), 'the still was drawn with another head file'
    J, B = glbio.load(glb); M4 = lambda e: np.array(e, float).reshape(4, 4).T; W4 = M4(rec['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld']); shapes = (rec.get('face') or {}).get('shapes') or {}
    m = [m for m in J['meshes'] if m['name'] == 'head'][0]; pr = m['primitives'][0]; rest = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); P = rest.copy(); names = (m.get('extras') or {}).get('targetNames') or []
    for k, w in shapes.items():
        if k in names: P = P + w * glbio.acc(J, B, pr['targets'][names.index(k)]['POSITION']).astype(float)
    part = glbio.acc(J, B, pr['attributes']['_PART']).reshape(-1).round().astype(int); P = P @ W4[:3, :3].T + W4[:3, 3]
    cam = np.array(rec['camera']['placeM'], float); aim = np.array(rec['camera']['aimM'], float); fov = float(rec['camera']['fovDeg']); Wp, Hp = rec['px'] if isinstance(rec.get('px'), list) else rec['pxOfTheStill']
    f = aim - cam; f /= np.linalg.norm(f); r = np.cross(f, [0, 1.0, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
    d = P - cam; z = d @ f; px = np.stack([((d @ r) / z / (t * Wp / Hp) + 1) / 2 * Wp, (1 - (d @ u) / z / t) / 2 * Hp], 1)
    key = lambda p: tuple(np.round(p * 1e5).astype(int)); piece = set(key(p) for p in rest[part > 0]); skin = np.nonzero(part == 0)[0]; loop = np.array([i for i in skin if key(rest[i]) in piece])
    a = loop[np.argmin(rest[loop, 0])]; b = loop[np.argmax(rest[loop, 0])]
    return rec, rest, px, loop, int(a), int(b)
for s in o.still:
    name, rest_ = s.split('=', 1); path, glb, trR, trL = rest_.split(':')
    if '/references/' in os.path.abspath(path): sys.exit('the stills must stand outside the tree')
    rec, rest, px, loop, a, b = corners(path, glb); im = np.asarray(Image.open(path).convert('RGB')).astype(float); lum = im @ LUM; e = {}
    for side, c, tr, x0, x1 in (('pictureRight', b, trR, -6, 3), ('pictureLeft', a, trL, -3, 6)):
        T = json.load(open(tr)); assert T['still']['sha256'] == sha(path) and T['head']['sha256'] == sha(glb), 'the trace is of another still or head file'
        by = {tuple(p['at']): p for p in T['px']}; cx, cy = int(round(px[c][0])), int(round(px[c][1])); kinds = collections.Counter(); dark = collections.Counter(); cells = []
        for y in range(cy - 1, cy + 5):
            for x in range(cx + x0, cx + x1 + 1):
                assert (x, y) in by, 'the trace does not hold the px %d,%d' % (x, y)
                n = by[(x, y)].get('drawnByThatRule'); L = float(lum[y, x])
                k = 'nothing' if not n else ("the head's skin" if n['draw'] == 'head' and not any(n['parts']) else "the mouth's piece %s" % (max(n['parts']) if n['draw'] == 'head' else n['draw']))
                kinds[k] += 1; dark[k] += int(L < o.dark)
                if L < o.dark: cells.append(dict(at=[x, y], lum=round(L, 1), kind=k))
        up = [i for i in loop if rest[i, 1] >= rest[c, 1]]; lo = [i for i in loop if rest[i, 1] < rest[c, 1]]; op = []
        for x in range(cx + x0, cx + x1 + 1):
            u_ = [px[i][1] for i in up if abs(px[i][0] - x) <= 1.5]; l_ = [px[i][1] for i in lo if abs(px[i][0] - x) <= 1.5]
            op.append(dict(x=x, upperBranchLowestPxY=round(float(max(u_)), 1) if u_ else None, lowerBranchHighestPxY=round(float(min(l_)), 1) if l_ else None, openingPx=round(float(min(l_) - max(u_)), 1) if u_ and l_ else None))
        got = [q['openingPx'] for q in op if q['openingPx'] is not None]
        e[side] = dict(cornersPoint=c, cornerAtRestMm=[round(float(v) * 1000, 1) for v in rest[c]], cornerPx=[round(float(v), 1) for v in px[c]], box=[cx + x0, cy - 1, cx + x1 + 1, cy + 5], pxOfTheBox=sum(kinds.values()), pxByKind=dict(kinds),
                       darkPx=sum(dark.values()), darkPxByKind={k: v for k, v in dark.items() if v}, darkPxOfTheMouthsPiece=sum(v for k, v in dark.items() if k.startswith("the mouth's piece")), darkPxOfTheHeadsSkin=dark.get("the head's skin", 0), theDarkPx=cells,
                       loopsOpeningByColumn=op, loopsWidestOpeningPx=max(got) if got else None, trace=dict(file=os.path.basename(tr), sha256=sha(tr)))
        print('%s %s: corner px %s box %s dark px %d by kind %s; of the mouth\'s piece %d; the loop\'s widest opening %s px' % (name, side, e[side]['cornerPx'], e[side]['box'], e[side]['darkPx'], e[side]['darkPxByKind'], e[side]['darkPxOfTheMouthsPiece'], e[side]['loopsWidestOpeningPx']))
    doc['stills'][name] = dict(still=os.path.basename(path), sha256=sha(path), head=rec.get('head'), headFileRead=dict(file=os.path.basename(glb), sha256=sha(glb)), drawerAsked=rec.get('drawerAsked'), pageCheckout=rec.get('checkout'), face=rec.get('face'), camera=rec.get('camera'), px=rec.get('px'), reading=e)
open(o.out, 'w').write(json.dumps(doc, indent=1))
