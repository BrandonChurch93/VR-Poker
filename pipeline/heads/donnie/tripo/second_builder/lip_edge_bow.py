#!/usr/bin/env python3
"""lip_edge_bow.py: a READER. How far the upper lip's lower edge at the mouth's middle stands under or over the line between the
mouth's two corners, over the mouth's width, in a still of ring_still.mjs (numpy; no render, nothing judged). Written for B4096 (1).

    python3 -B second_builder/lip_edge_bow.py --still NAME=S.png:HEAD.glb [--still ...] [--copy /tmp/ap/F3.png] [--says "..."] --out OUT.json

WHY: blind readers m2 and k1 on sheet m283 (the lead's B4096 (1)): in the sheet's row 3 (the laugh's hold, 26.3 handed to setCamera,
from the seat) the lip's edge of all three lots hangs 0.054 to 0.061 W below the corner line, where the copy of F3 stands 0.018 W
above it. Their own rule is not in hand. A rule on the picture's px alone did not hold on every lot (the dark crease that leads to
the corners is not seen where the lip lies on the lower lip), so this is THE SECOND BUILDER'S rule on the head's own points, put
where the still's record says they stood (as held_px_trace.py puts them: the node donnie_head's place in the room, the face's shapes
at the record's weights, the camera's place, aim and the number handed to setCamera, the still's size):
  THE LOOP = the points of the head's skin (_PART 0) that stand at the rest place of a point of the mouth's piece (_PART over 0):
  where the lips' skin ends. THE CORNERS = the loop's point of least x and its point of greatest x at rest (head's frame), each put
  through the camera. W = the px between them along the picture's x. THE UPPER LIP = the skin points that the shape jawOpen at 1
  moves down by under --jaw mm (3: the jaw does not carry them; the lip's foot moves 1 to 2 mm with the jaw, so 1 mm would read a
  point higher on the lip) and whose rest place stands from --down mm under to --up mm over the
  corners' rest line (not the nose) and in the head's front half (rest z over 0; added 3:30 PM MT, Dec 8: from the seat the
  nape's points fall on the same px columns, and on trial x1, whose lip's foot stands higher, the rule without it took the nape's
  point 2246, rest z -165.9, for the edge; on the film ecafd11e the edge's point is 4349 with it and without it and the numbers
  sent, 12.0 px = 0.079 W, are the same). THE EDGE AT THE MIDDLE = of the upper lip's points whose px x stands within 0.05 W of the
  corners' midpoint: the lowest px in the picture (the lip's foot as the camera sees it). bow = (the edge's px y - the corner line's
  px y at the midpoint) / W; over 0 = the edge hangs under the corner line; under 0 = it stands over it.
The rule does not ask whether the edge's point is SEEN: at the laugh's peak the lowest such point stands behind the teeth (read
there, the number is not the seen edge's). At the laugh's hold the edge's px y stands within 1 px of the upper teeth's top row in
the still (538.2 against 538 to 539 on the fitted file 2da45963, llvmpipe); the row reads the hold alone.
HEAD.glb must be the file the still's record names (the fitted file when the still was drawn of it).
THE COPY of F3 (a copy outside the tree, never a file inside references/approved/) has no points; it is read on its px by reader
vq7's opening (Lum = 0.299 R + 0.587 G + 0.114 B; tooth px G/R >= 0.74 and Lum >= 80 and R < 245; dark px Lum < 60; the opening = the
joined tooth-or-dark region that holds --copy-seed; W = its width): a corner's row = the mean row of the opening's px in its two
outermost columns at that end; the edge at the middle = the median of the opening's highest row over the columns within 0.05 W of
the midpoint; bow as above. So the copy's number and the stills' numbers come by two rules; both are written in the output."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..'))
import glbio
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def read(still, glb, up, down, jaw):
    rec = json.load(open(still + '.record.json'))
    if rec['head']['sha256'] != sha(glb): return rec, {'why': 'the still was drawn with another head file'}
    J, B = glbio.load(glb); M4 = lambda e: np.array(e, float).reshape(4, 4).T; W4 = M4(rec['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld']); shapes = (rec.get('face') or {}).get('shapes') or {}
    m = [m for m in J['meshes'] if m['name'] == 'head'][0]; pr = m['primitives'][0]; rest = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); P = rest.copy(); names = (m.get('extras') or {}).get('targetNames') or []
    for k, w in shapes.items():
        if k in names: P = P + w * glbio.acc(J, B, pr['targets'][names.index(k)]['POSITION']).astype(float)
    jy = glbio.acc(J, B, pr['targets'][names.index('jawOpen')]['POSITION']).astype(float)[:, 1] * 1000
    part = glbio.acc(J, B, pr['attributes']['_PART']).reshape(-1).round().astype(int); P = P @ W4[:3, :3].T + W4[:3, 3]
    cam = np.array(rec['camera']['placeM'], float); aim = np.array(rec['camera']['aimM'], float); fov = float(rec['camera']['fovDeg']); Wp, Hp = rec['px'] if isinstance(rec['px'], list) else rec['pxOfTheStill']
    f = aim - cam; f /= np.linalg.norm(f); r = np.cross(f, [0, 1.0, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
    d = P - cam; z = d @ f; px = np.stack([((d @ r) / z / (t * Wp / Hp) + 1) / 2 * Wp, (1 - (d @ u) / z / t) / 2 * Hp], 1)
    key = lambda p: tuple(np.round(p * 1e5).astype(int)); piece = set(key(p) for p in rest[part > 0]); skin = np.nonzero(part == 0)[0]; loop = np.array([i for i in skin if key(rest[i]) in piece])
    if len(loop) < 8: return rec, {'why': 'the loop holds %d points' % len(loop)}
    a = loop[np.argmin(rest[loop, 0])]; b = loop[np.argmax(rest[loop, 0])]; ca, cb = (px[a], px[b]) if px[a][0] < px[b][0] else (px[b], px[a]); W = float(cb[0] - ca[0]); mid = float((ca[0] + cb[0]) / 2); line = float((ca[1] + cb[1]) / 2)
    ra, rb = rest[a] * 1000, rest[b] * 1000; rl = lambda x: ra[1] + (rb[1] - ra[1]) * (x - ra[0]) / (rb[0] - ra[0]); R = rest[skin] * 1000; over = R[:, 1] - rl(R[:, 0])
    sel = skin[(jy[skin] > -jaw) & (over >= -down) & (over <= up) & (R[:, 2] > 0) & (np.abs(px[skin, 0] - mid) <= 0.05 * W)]
    if not len(sel): return rec, {'why': 'no skin point of the upper lip within 0.05 W of the midpoint', 'W': round(W, 1)}
    e = sel[np.argmax(px[sel, 1])]; rnd = lambda v, n=1: [round(float(q), n) for q in v]
    return rec, {'loopPoints': int(len(loop)), 'cornersPoints': [int(a), int(b)], 'cornersAtRestMm': [rnd(ra), rnd(rb)], 'cornersPx': [rnd(ca), rnd(cb)], 'W': round(W, 1), 'midpointPxX': round(mid, 1), 'cornerLinePxYAtTheMidpoint': round(line, 1),
                 'upperLipPointsRead': int(len(sel)), 'edgesPoint': int(e), 'edgesPointAtRestMm': rnd(rest[e] * 1000), 'edgePx': rnd(px[e]), 'jawOpenMovesTheEdgesPointDownMm': round(float(-jy[e]), 2), 'bowPx': round(float(px[e][1] - line), 1), 'bowOverW': round(float((px[e][1] - line) / W), 3)}


def read_copy(path, cell, seed):
    from PIL import Image
    from scipy import ndimage
    x0, y0, x1, y1 = cell; sx, sy = seed[0] - x0, seed[1] - y0
    im = np.asarray(Image.open(path).convert('RGB').crop((x0, y0, x1, y1))).astype(float); R, G, B = im[..., 0], im[..., 1], im[..., 2]; L = 0.299 * R + 0.587 * G + 0.114 * B
    tooth = (G / np.maximum(R, 1) >= 0.74) & (L >= 80) & (R < 245); dark = L < 60
    if not (tooth | dark)[sy, sx]: return {'why': 'the seed is no tooth or dark px (Lum %.1f)' % L[sy, sx]}
    lab, _ = ndimage.label(tooth | dark); op = lab == lab[sy, sx]; xs = np.nonzero(op)[1]; cl, cr = int(xs.min()), int(xs.max()); W = cr - cl + 1; mid = (cl + cr) / 2.0
    cy = lambda cols: float(np.mean([np.nonzero(op[:, x])[0].mean() for x in cols])); yl, yr = cy([cl, cl + 1]), cy([cr - 1, cr]); line = (yl + yr) / 2
    e = float(np.median([np.nonzero(op[:, x])[0][0] for x in range(cl, cr + 1) if abs(x - mid) <= 0.05 * W]))
    return {'W': W, 'cornerColumns': [cl, cr], 'cornerRows': [round(yl, 1), round(yr, 1)], 'edgeRowAtTheMiddle': e, 'bowPx': round(e - line, 1), 'bowOverW': round((e - line) / W, 3)}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--still', action='append', required=True); ap.add_argument('--up', type=float, default=25.0); ap.add_argument('--down', type=float, default=6.0); ap.add_argument('--jaw', type=float, default=3.0); ap.add_argument('--copy'); ap.add_argument('--copy-cell', default='1580,400,2020,640'); ap.add_argument('--copy-seed', default='1796,525'); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); o = ap.parse_args()
    git = lambda *c: subprocess.run(['git', '-C', HERE] + list(c), capture_output=True, text=True).stdout
    doc = {'tool': 'pipeline/heads/donnie/tripo/second_builder/lip_edge_bow.py', 'toolSha256': sha(os.path.abspath(__file__)), 'says': o.says,
           'rules': "the second builder's, on the head's own points put where the still's record says they stood, as this tool's text writes them; the readers' own rule is not in hand",
           'checkout': {'commit': git('rev-parse', 'HEAD').strip(), 'filesThatDifferFromTheCommit': len([l for l in git('status', '--short').splitlines() if l.strip()])}, 'upMm': o.up, 'downMm': o.down, 'jawMm': o.jaw, 'stills': {}}
    if o.copy:
        if '/references/' in os.path.abspath(o.copy): sys.exit('the copy must stand outside the tree')
        ints = lambda v: [int(q) for q in v.split(',')]; doc['copy'] = {'still': os.path.basename(o.copy), 'sha256': sha(o.copy), 'cell': ints(o.copy_cell), 'seed': ints(o.copy_seed), 'rule': "the px rule of this tool's text (the copy has no points)", 'reading': read_copy(o.copy, ints(o.copy_cell), ints(o.copy_seed))}
        print('copy:', doc['copy']['reading'])
    for s in o.still:
        name, rest = s.split('=', 1); path, glb = rest.rsplit(':', 1)
        if '/references/' in os.path.abspath(path): sys.exit('the stills must stand outside the tree')
        rec, r = read(path, glb, o.up, o.down, o.jaw)
        doc['stills'][name] = {'still': os.path.basename(path), 'sha256': sha(path), 'head': rec.get('head'), 'headFileRead': {'file': os.path.basename(glb), 'sha256': sha(glb)}, 'drawerAsked': rec.get('drawerAsked'), 'pageCheckout': rec.get('checkout'), 'face': rec.get('face'), 'camera': rec.get('camera'), 'px': rec.get('px'), 'reading': r}
        print(name + ':', 'W', r.get('W'), 'corners', r.get('cornersPx'), 'edge', r.get('edgePx'), 'bow', r.get('bowPx'), 'px =', r.get('bowOverW'), 'W', r.get('why', ''))
    json.dump(doc, open(o.out, 'w'), indent=1, allow_nan=False)


main()
