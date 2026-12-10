#!/usr/bin/env python3
"""eye_centres_px_in_two_test_frames.py (second builder; B5878 (2)(a), Dec 10): arithmetic on records, no page run, no file drawn.

  python3 -B eye_centres_px_in_two_test_frames.py --record NAME=STILL.png.record.json [--record ...] --out OUT.json

Each record is one my still tool wrote at the state both tests set (tick 1260, Donnie idle, no line, his look on [0,1.32,0.85] since
1080): it holds the two eyeballs' middles in the room. Those middles are laid through a camera as three.js lays them (looking from
place to aim, up 0,1,0, the angle upright, the frame square, 640 by 640) for:
 A  tests/world.donnie.sockets.test.ts: place [0,1.32,0.85], aim [0.999,1.255,-0.205], 14 degrees. Its four boxes are laid from the
    two middles (the one at the picture's left is its L): asked here is whether each box lies whole inside the frame.
 B  tests/world.eye.knee.test.ts, Donnie: place [0,1.32,0.85], aim [0.86,1.24,0.0], 26.3 degrees. Its two boxes are fixed px
    (boxL 215,225 to 285,285; boxR 315,225 to 385,285, the far edge not counted): asked here is whether each middle lies inside its
    box, and how far from the box's nearest side, with the ball's radius in px beside it (12 mm taken as the radius; a round number of
    mine, not read from the head file).
 C  the light's close frame my tool draws: the same place and aim at 6.0 degrees; where the middles fall (inside 0..640 or not).
A forecast by arithmetic: no test is run and no px is read.
"""
import argparse, json, math
ap = argparse.ArgumentParser(); ap.add_argument('--record', action='append', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
sub = lambda p, q: [p[i] - q[i] for i in range(3)]; dot = lambda p, q: sum(p[i] * q[i] for i in range(3))
cross = lambda p, q: [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]
def unit(p): n = math.sqrt(dot(p, p)); return [v / n for v in p]
def px(point, place, aim, fov, size=640):
    f = unit(sub(aim, place)); r = unit(cross(f, [0, 1, 0])); u = cross(r, f); d = sub(point, place); z = dot(d, f); t = math.tan(math.radians(fov) / 2)
    return [round((dot(d, r) / (z * t) * 0.5 + 0.5) * size, 2), round((0.5 - dot(d, u) / (z * t) * 0.5) * size, 2)], round(size / (2 * z * t) / 1000, 4)
PLACE = [0, 1.32, 0.85]
OFF = {'sockL': ('L', -72.21, -55.7, 80, 30), 'sockR': ('R', -65.96, -53.61, 80, 30), 'cheekL': ('L', -72.21, 59.345, 80, 65), 'cheekR': ('R', -25.96, 59.345, 80, 65)}
KNEE = {'L': [215, 225, 285, 285], 'R': [315, 225, 385, 285]}
rows = []
for spec in a.record:
    name, path = spec.split('=', 1); rec = json.load(open(path)); balls = rec['eyeballsMiddlesInTheRoomM']
    row = {'name': name, 'record': path, 'checkout': rec['checkout']['commit'], 'head': rec['head']['sha256'], 'tier': rec['tier'], 'state': rec['state'], 'eyeballsMiddlesInTheRoomM': balls}
    # A
    pts = sorted([px(balls[n], PLACE, [0.999, 1.255, -0.205], 14.0)[0] for n in balls]); c = {'L': pts[0], 'R': pts[1]}; boxes = {}
    for k, (side, dx, dy, w, h) in OFF.items():
        x0 = round(c[side][0] + dx); y0 = round(c[side][1] + dy); b = [x0, y0, x0 + w, y0 + h]
        boxes[k] = {'box': b, 'wholeInsideTheFrame': b[0] >= 0 and b[1] >= 0 and b[2] <= 640 and b[3] <= 640}
    row['A_sockets_14deg'] = {'middlesPx': c, 'bothMiddlesInsideTheFrame': all(0 <= v < 640 for p in pts for v in p), 'boxes': boxes, 'boxesNotWholeInside': sum(1 for b in boxes.values() if not b['wholeInsideTheFrame'])}
    # B
    k = {}; outs = 0
    both = sorted([px(balls[n], PLACE, [0.86, 1.24, 0.0], 26.3) for n in balls], key=lambda v: v[0][0])
    for side, (p, pxmm) in zip(['L', 'R'], both):
        b = KNEE[side]; inside = b[0] <= p[0] < b[2] and b[1] <= p[1] < b[3]
        gap = round(min(p[0] - b[0], b[2] - p[0], p[1] - b[1], b[3] - p[1]), 2)
        k[side] = {'middlePx': p, 'box': b, 'middleInsideItsBox': inside, 'pxToTheNearestSideOfItsBoxMinusIsOutside': gap, 'ballRadiusPxAt12mm': round(12 * pxmm, 2), 'wholeBallInsideItsBoxAt12mm': inside and gap >= 12 * pxmm}
        outs += 0 if inside else 1
    row['B_eye_knee_26_3deg'] = {'eyes': k, 'middlesOutOfTheirBoxes': outs, 'ballsNotWholeInsideAt12mm': sum(1 for v in k.values() if not v['wholeBallInsideItsBoxAt12mm'])}
    # C
    pc = sorted([px(balls[n], PLACE, [0.999, 1.255, -0.205], 6.0)[0] for n in balls])
    row['C_close_6deg'] = {'middlesPx': {'L': pc[0], 'R': pc[1]}, 'middlesInsideTheFrame': sum(1 for p in pc if all(0 <= v < 640 for v in p))}
    rows.append(row)
json.dump({'tool': 'pipeline/heads/donnie/tripo/second_builder/eye_centres_px_in_two_test_frames.py', 'says': 'arithmetic on the records; no test run, no px read', 'rows': rows}, open(a.out, 'w'), indent=1)
for r in rows:
    A = r['A_sockets_14deg']; B = r['B_eye_knee_26_3deg']; C = r['C_close_6deg']
    print(r['name'], r['checkout'][:8], r['head'][:8])
    print('  A middles', A['middlesPx'], 'boxes not whole inside', A['boxesNotWholeInside'], {k: v['box'] for k, v in A['boxes'].items()})
    print('  B', {s: (v['middlePx'], v['middleInsideItsBox'], v['pxToTheNearestSideOfItsBoxMinusIsOutside'], v['ballRadiusPxAt12mm']) for s, v in B['eyes'].items()}, 'middles out', B['middlesOutOfTheirBoxes'], 'balls not whole inside', B['ballsNotWholeInsideAt12mm'])
    print('  C middles', C['middlesPx'], 'inside the frame', C['middlesInsideTheFrame'])
