#!/usr/bin/env python3
"""lit_sum_at_points_shaded_normal_against_turned.py --head NAME=HEAD.glb [--head ..] --record STILL.record.json --look config/look.json
       --shapes '{"jawOpen":0.6,..}' --face NAME --points 3068,2996,.. --says WORDS --out O.json      (B5546 (2); run from the folder above with PYTHONPATH=.)
A SUM by files, no still, no build. For each point named, under a face's shapes: the light that falls on the skin there by the
page's own lights at a still's tick, once with the normal the page shades with today (the file's rest normal plus the shapes'
normals, of which the files carry none) and once with that normal TURNED with the surface (shape_normals.py's `wanted`, the same
sum line for line). Two numbers a point and a head; and, for the scale, the sum
on a skin that would face Donnie's top spot at that place.
THE LIGHTS: kind, strength, colour and place of every light as ring_still.mjs wrote them into STILL.record.json at its tick
(`lights`), and the head's place in the room from the same record (`eyeballsInTheRoom.*.hangsOnWorld`, the node donnie_head, on
which the draw `head` hangs with no move of its own). What the record does not hold is taken from config/look.json as
src/world/lights.ts lays it: a man's top and fill spot aim at (u*tr, ty, u*tr) with u the seat's way out from the lamp's rest
(the spot's place less the rest's, over dr; the rest's place across the floor is the place all the top spots stand equally
far from), cone angleDegrees, softness, decay; the lamp's cone liveAngleDegrees and
liveSoftness, decay 2, reach reachM, aimed straight DOWN (the pivot is not in the record: STATED, not read; the angle of each
point off that axis is written so the room it has can be seen); the neon decay 2, reach reachM; the two sky-and-ground lights'
ground colours (fill.ground, lamp.bounce.ground), up = +y.
THE SUM, as three.js sums a light on a matt skin: spot and point: colour x strength x max(0, n.l) x 1/max(d^decay, 0.01)
x (1 - (d/reach)^4)^2 where a reach is set x smoothstep(cos(angle), cos(angle x (1 - softness)), cos off the axis); sky-and-ground:
strength x mix(ground, sky, 0.5 n.up + 0.5). Colours from sRGB to linear. The number said is the sum's luminance
(0.2126 R + 0.7152 G + 0.0722 B), linear, of the LIGHT alone.
WHAT IS NOT IN THE SUM (so the number is not a px's Lum on a still): the paint, the normal picture, the gloss, every shadow
(the lamp's and the top spots' are shadow casters), the smoke, the tone curve, the grade and the lens. It changes nothing and judges nothing."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(H))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--head', action='append', required=True); ap.add_argument('--record', required=True); ap.add_argument('--look', required=True)
ap.add_argument('--shapes', required=True); ap.add_argument('--face', required=True); ap.add_argument('--points', required=True); ap.add_argument('--says', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
git = lambda *c: subprocess.run(('git', '-C', H) + c, capture_output=True, text=True).stdout.strip()
sh = json.loads(a.shapes); pts = [int(v) for v in a.points.split(',')]; rec = json.load(open(a.record)); g = json.load(open(a.look))['lightGroups']
lin = lambda h: np.array([((c / 255 / 12.92) if c / 255 <= 0.04045 else ((c / 255 + 0.055) / 1.055) ** 2.4) for c in bytes.fromhex(h.lstrip('#'))])
lum = lambda c: float(0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]); unit = lambda v: v / np.linalg.norm(v)
hw = [v['hangsOnWorld'] for v in rec['eyeballsInTheRoom'].values() if v['hangsOn'] == 'donnie_head'][0]; M = np.array(hw, float).reshape(4, 4).T; Rm = M[:3, :3]
top = {l['name']: np.array(l['placeM'], float) for l in rec['lights'] if 'man-top' in l['name']}; men = g['lamp']['men']
tq = np.array([[p[0], p[2]] for p in top.values()]); A_ = 2 * (tq[1:] - tq[0]); b_ = (tq[1:] ** 2).sum(1) - (tq[0] ** 2).sum(); cxz = np.linalg.lstsq(A_, b_, rcond=None)[0]  # the place all the top spots stand equally far from
rest = np.array([cxz[0], list(top.values())[0][1] - men['top']['dy'], cxz[1]])
L = []
for l in rec['lights']:
    if not l['seen'] or not l['strength']: continue
    c = lin(l['colour']) * l['strength']; p = np.array(l['placeM'], float); n = l['name']; e = dict(name=n, kind=l['kind'], strength=l['strength'], colour=l['colour'], placeM=l['placeM'], castsShadow=l['castsShadow'])
    if l['kind'] == 'SpotLight' and ('man-top' in n or 'man-fill' in n):
        seat = n.split('-')[-1]; spec = men['top' if 'man-top' in n else 'fill']; u = (top['world.light.man-top-' + seat] - rest) / men['top']['dr']
        aim = np.array([rest[0] + u[0] * spec['tr'], spec['ty'], rest[2] + u[2] * spec['tr']]); e.update(aimM=[round(float(v), 3) for v in aim], angleDeg=spec['angleDegrees'], softness=spec['softness'], decay=spec['decay'], reachM=0)
    elif l['kind'] == 'SpotLight': e.update(aimM=[round(float(v), 3) for v in p + np.array([0, -1.0, 0])], aimStated='straight down; the pivot is not in the record', angleDeg=g['lamp']['liveAngleDegrees'], softness=g['lamp']['liveSoftness'], decay=2, reachM=g['lamp']['reachM'])
    elif l['kind'] == 'PointLight': e.update(decay=2, reachM=g['neon']['reachM'])
    elif l['kind'] == 'HemisphereLight': e.update(ground=g['fill']['ground'] if n.endswith('.fill') else g['lamp']['bounce']['ground'], up=[0, 1, 0])
    else: sys.exit('a kind of light this sum does not know: ' + l['kind'])
    L.append((e, c, p))
def fall(e, c, p, x, n):
    if e['kind'] == 'HemisphereLight': w = 0.5 * n[1] + 0.5; return lin(e['ground']) * e['strength'] * (1 - w) + c * w, None
    d = p - x; dist = np.linalg.norm(d); l = d / dist; f = 1 / max(dist ** e['decay'], 0.01)
    if e['reachM'] > 0: f *= float(np.clip(1 - (dist / e['reachM']) ** 4, 0, 1)) ** 2
    off = None
    if e['kind'] == 'SpotLight':
        ax = unit(np.array(e['aimM'], float) - p); cs = float(-l @ ax); off = float(np.degrees(np.arccos(np.clip(cs, -1, 1))))
        c0 = np.cos(np.radians(e['angleDeg'])); c1 = np.cos(np.radians(e['angleDeg'] * (1 - e['softness']))); t = float(np.clip((cs - c0) / (c1 - c0), 0, 1)); f *= t * t * (3 - 2 * t)
    return c * f * max(0.0, float(n @ l)), off
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
heads = {}
for hh in a.head:
    name, path = hh.split('=', 1); J, B = glbio.load(path); mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
    P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
    tj = path[:-4] + '.json'; own = json.load(open(tj))['fit']['linings']['trianglesThatOwnTexels'] if os.path.exists(tj) else len(T); TS = T[:own]
    N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12); n0 = glbedit.normals(P0, TS); P1 = P0.copy(); dN = np.zeros_like(N0); carry = 0
    for s, w in sh.items():
        if s not in names or not w: continue
        t = pr['targets'][names.index(s)]; P1 += w * glbio.acc(J, B, t['POSITION']).astype(float)
        if 'NORMAL' in t: dN += w * glbio.acc(J, B, t['NORMAL']).astype(float); carry += 1
    shaded = N0 + dN; shaded /= np.maximum(np.linalg.norm(shaded, axis=1, keepdims=True), 1e-12); n1 = glbedit.normals(P1, TS)
    ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    wanted = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_); wanted = np.where(s_ < 1e-9, N0, wanted); off = ang(shaded, wanted)
    rows = []
    for i in pts:
        x = M[:3, :3] @ P1[i] + M[:3, 3]; r = dict(point=i, atRestMm=[round(float(v), 2) for v in P0[i] * 1000], inTheRoomM=[round(float(v), 4) for v in x], offDeg=round(float(off[i]), 2)); parts = {}
        for key, nn in (('today', shaded[i]), ('turned', wanted[i])):
            nw = unit(Rm @ nn); tot = np.zeros(3); byLight = {}
            for e, c, p in L:
                v, o = fall(e, c, p, x, nw); tot += v; byLight[e['name'].replace('world.light.', '')] = round(lum(v), 4)
                if o is not None and key == 'today': parts.setdefault('degOffTheSpotsAxis', {})[e['name'].replace('world.light.', '')] = round(o, 1)
            r['litSum_' + key] = round(lum(tot), 4); r['byLight_' + key] = {k: v for k, v in byLight.items() if v}
        tp = [(e, c, p) for e, c, p in L if e['name'].endswith('man-top-donnie')]
        if tp: e, c, p = tp[0]; r['litSumOfASkinThatFacesDonniesTopSpotThere_noShadow'] = round(lum(fall(e, c, p, x, unit(p - x))[0]), 4)
        r['turnedOverToday'] = round(r['litSum_turned'] / r['litSum_today'], 3) if r['litSum_today'] else None; r.update(parts); rows.append(r)
    heads[name] = dict(file=path, sha256=hashlib.sha256(open(path, 'rb').read()).hexdigest(), shapesOfTheFaceThatCarryANormal=carry, points=rows)
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/lit_sum_at_points_shaded_normal_against_turned.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').splitlines() if l.strip()])),
           face=a.face, shapes=sh, record=dict(file=a.record, sha256=hashlib.sha256(open(a.record, 'rb').read()).hexdigest(), state=rec.get('state'), pngSha256=rec.get('pngSha256')), lookJsonSha256=hashlib.sha256(open(a.look, 'rb').read()).hexdigest(),
           headInTheRoom=[[round(float(v), 5) for v in row] for row in M], lampsRestM=[round(float(v), 3) for v in rest], lights=[e for e, _, _ in L],
           notInTheSum='the paint, the normal picture, the gloss, every shadow, the smoke, the tone curve, the grade, the lens', heads=heads)
json.dump(out, open(a.out, 'w'), indent=1)
for name, h in heads.items():
    print(name, h['sha256'][:8], 'face', a.face)
    for r in h['points']: print('  point %5d off %6.2f deg  lit sum today %7.4f  turned %7.4f  turned/today %s  | today by light %s' % (r['point'], r['offDeg'], r['litSum_today'], r['litSum_turned'], r['turnedOverToday'], json.dumps(r['byLight_today'])))
