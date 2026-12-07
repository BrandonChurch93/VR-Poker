#!/usr/bin/env python3
"""eye_forward_read.py: a READER (numpy). Each eyeball's forward against the head's forward (+z of the file's root) with no look laid.

    python3 eye_forward_read.py --glb HEAD.glb[,HEAD2.glb,...] [--out r.json]

Asked by the lead's B2174 (3) for Sal's and Vince's heads (read only). Per ball (nodes eyeball_L, eyeball_R), by two rules:
  pupil: the middle of the pupil's points (COLOR_0 luminance under 0.006: pupil_mark.py's rule, the same eye_axis.py uses). Sal's and
         Vince's balls paint the disc by a picture, so this rule finds no point there and gives no number.
  disc:  the middle of the painted disc by area: 36 places a triangle, each place's colour = the ball's picture there (nearest texel,
         when it has one) times COLOR_0 (when it has one); a place is of the disc when its luminance is under half the ball's 90th
         percentile (the white); the places' mean by area. (Sal's picture carries a grey band that falls under this: read "black".)
  black: the same places, of luminance under 0.1 (near-black: the pupil, or a disc painted near-black as Vince's is).
  Both disc and black keep only places in the front half of the ball (own z above 0): a triangle that spans the picture's seam
  at the ball's back would else carry the disc's texels there.
  nodesOwnZ: no rule of paint at all: the ball's node's own +z, turned by the node's turn and its parents'.
Either middle is taken from the node's own origin, turned by the node's own turn and every parent's turn up to the root; then its
angle to his left (+x) and down (-y) from +z, the whole angle, and the angle between the two balls' forwards. It says how many points
or places each rule found and which nodes carry a turn. It changes nothing and judges nothing.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from PIL import Image
import io
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
LUM = np.array([0.2126, 0.7152, 0.0722]); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); unit = lambda v: v / np.linalg.norm(v)

def quat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])

def turn_of(nd):
    if 'matrix' in nd:
        M = np.array(nd['matrix'], float).reshape(4, 4).T[:3, :3]; return M / np.linalg.norm(M, axis=0)
    return quat(nd['rotation']) if 'rotation' in nd else np.eye(3)

ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out'); a = ap.parse_args(); doc = dict(tool='pipeline/heads/donnie/tripo/eye_forward_read.py', unit='degrees', rule='pupil = points of the ball whose COLOR_0 luminance is under 0.006', heads=[])
for path in a.glb.split(','):
    J, B = glbio.load(path); parent = {c: i for i, n in enumerate(J['nodes']) for c in n.get('children', [])}; rec = dict(file=os.path.basename(path), sha256=sha(path), eyes={}); fw = {}; fwb = {}; fwz = {}
    for name in ('eyeball_L', 'eyeball_R'):
        i = next((k for k, n in enumerate(J['nodes']) if n.get('name') == name), None)
        if i is None: rec['eyes'][name] = dict(node='not in the file'); continue
        nd = J['nodes'][i]; pr = J['meshes'][nd['mesh']]['primitives'][0]; P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float)
        C = None
        if 'COLOR_0' in pr['attributes']:
            C = glbio.acc(J, B, pr['attributes']['COLOR_0']).astype(float)[:, :3]; C = C / (255.0 if C.max() > 1.5 and C.max() <= 255 else 65535.0 if C.max() > 255 else 1.0)
        pup = (C @ LUM) < 0.006 if C is not None else np.zeros(len(P), bool)
        T = np.asarray(glbio.acc(J, B, pr['indices'])).reshape(-1, 3); n = 8; W = np.array([[(a_ + 1 / 3) / n, (b_ + 1 / 3) / n, 1 - (a_ + b_ + 2 / 3) / n] for a_ in range(n) for b_ in range(n - a_)]); W = W[:36]
        pos = np.einsum('sk,tkd->tsd', W, P[T]); col = np.ones(pos.shape); area = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
        if C is not None: col = col * np.einsum('sk,tkd->tsd', W, C[T])
        tex = J['materials'][pr['material']].get('pbrMetallicRoughness', {}).get('baseColorTexture') if 'material' in pr else None
        if tex is not None and 'TEXCOORD_0' in pr['attributes']:
            im = J['images'][J['textures'][tex['index']]['source']]; bv = J['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0); I = np.asarray(Image.open(io.BytesIO(bytes(B[o:o + bv['byteLength']]))).convert('RGB'), float) / 255.0
            UV = np.einsum('sk,tkd->tsd', W, np.asarray(glbio.acc(J, B, pr['attributes']['TEXCOORD_0']), float)[T]); x = np.clip((UV[..., 0] % 1) * I.shape[1], 0, I.shape[1] - 1).astype(int); y = np.clip((UV[..., 1] % 1) * I.shape[0], 0, I.shape[0] - 1).astype(int); col = col * I[y, x]
        lum = col @ LUM; white = float(np.percentile(lum, 90)); front = pos[..., 2] > 0; disc = (lum < white / 2) & front; wgt = (area[:, None] * disc) / len(W)
        fd = unit((pos * wgt[..., None]).sum((0, 1))) if disc.any() else None
        R = np.eye(3); k = i; turns = []
        while k is not None:
            Tn = turn_of(J['nodes'][k])
            if not np.allclose(Tn, np.eye(3), atol=1e-6): turns.append(J['nodes'][k].get('name', str(k)))
            R = Tn @ R; k = parent.get(k)
        say = lambda g: dict(forwardToHisLeftDeg=round(float(np.degrees(np.arctan2(g[0], g[2]))), 2), forwardDownDeg=round(float(np.degrees(np.arcsin(-g[1]))), 2), fromTheHeadsForwardDeg=round(float(np.degrees(np.arccos(np.clip(g[2], -1, 1)))), 2))
        e = dict(points=len(P), nodesThatCarryATurn=turns, ballsRadiusMm=round(float(np.median(np.linalg.norm(P, axis=1))) * 1000, 2), targets=bool(pr.get('targets')), paintedBy=('a picture' if tex is not None else '') + (' COLOR_0' if C is not None else ''))
        e['pupil'] = dict(pointsFound=int(pup.sum()), **(say(unit(R @ unit(P[pup].mean(0)))) if pup.any() else dict(says='no point under the rule: no number')))
        e['disc'] = dict(placesFound=int(disc.sum()), whiteLuminance=round(white, 4), discAreaMm2=round(float(wgt.sum()) * 1e6, 2), **(say(unit(R @ fd)) if fd is not None else dict(says='no place under the rule: no number')))
        blk = (lum < 0.1) & front; wb = (area[:, None] * blk) / len(W); fb = unit((pos * wb[..., None]).sum((0, 1))) if blk.any() else None
        e['black'] = dict(placesFound=int(blk.sum()), areaMm2=round(float(wb.sum()) * 1e6, 2), **(say(unit(R @ fb)) if fb is not None else dict(says='no place under the rule: no number')))
        e['nodesOwnZ'] = say(unit(R @ np.array([0, 0, 1.0])))
        if fd is not None: fw[name] = unit(R @ fd)
        if fb is not None: fwb[name] = unit(R @ fb)
        fwz[name] = unit(R @ np.array([0, 0, 1.0]))
        rec['eyes'][name] = e
    if len(fw) == 2: rec['theTwoDiscForwardsApartDeg'] = round(float(np.degrees(np.arccos(np.clip(fw['eyeball_L'] @ fw['eyeball_R'], -1, 1)))), 2)
    apart = lambda d: round(float(np.degrees(np.arccos(np.clip(d['eyeball_L'] @ d['eyeball_R'], -1, 1)))), 2) if len(d) == 2 else None
    rec['theTwoBlackForwardsApartDeg'] = apart(fwb); rec['theTwoNodesOwnZApartDeg'] = apart(fwz)
    doc['heads'].append(rec); print(rec['file'], 'sha256', rec['sha256'][:8], 'apart by disc', rec.get('theTwoDiscForwardsApartDeg'), 'by black', rec['theTwoBlackForwardsApartDeg'], "by the nodes' own z", rec['theTwoNodesOwnZApartDeg'])
    for k_, e in rec['eyes'].items(): print('  ', k_, 'turns', e.get('nodesThatCarryATurn'), '| black', json.dumps(e.get('black')), '| nodesOwnZ', json.dumps(e.get('nodesOwnZ')))
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
