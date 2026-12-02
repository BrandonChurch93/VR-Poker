"""How big Sal and the table stand in the frame of V1, beside the build drawn from V1's fitted camera.

  python3 pipeline/blender/sal/frame_v1.py out/work/sal

Asked by the lead (Dec 2, 2026, 5:59 AM MT) to tell three cases apart: the whole man is small in the frame, only his
head is, or the camera is off (then the table is off too). Nothing is scaled here; this only measures.

Shares: a width is a share of the frame's width, a height or a row is a share of the frame's height (from the top).
The last column, V1 over build, is the same whichever of the two is used.

V1: READ by eye off a grid of hundredths drawn over a COPY of V1 (out/work/sal/ref/V1.png; the approved file is only
ever read by the copy step). About 0.005 either way.
Build: MEASURED on the still out/work/sal/stills/seated.film.v1cam.png (the home pose, the camera of eyes_v1.py), or
WORKED OUT through the same camera for things the still does not hold (the glass is the table's).
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image

OUT = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
C = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))
B = json.load(open(os.path.join(HERE, 'body.json')))
A = json.load(open(os.path.join(HERE, 'actions.json')))
R = json.load(open(os.path.join(OUT, 'record.seated.film.json')))
E = json.load(open(os.path.join(OUT, 'eyes_v1.json')))

# READ off the copy of V1. Each line: what, the two ends read, on which axis.
V1 = {
    'a': {'what': "the jacket's outer edges, at its widest (the sleeves)", 'from': 0.370, 'to': 0.625, 'axis': 'width'},
    'a2': {'what': "the jacket's outer edges at the shoulder line (row 0.45)", 'from': 0.415, 'to': 0.602, 'axis': 'width'},
    'b': {'what': 'head, top to chin', 'from': 0.262, 'to': 0.432, 'axis': 'height'},
    'c': {'what': "the head's greatest width (ear to ear)", 'from': 0.461, 'to': 0.539, 'axis': 'width'},
    'd_row': {'what': "the top of the table's rail where it passes in front of him (row)", 'row': 0.647, 'axis': 'row'},
    'd_wide': {'what': "the table's width in the frame at its widest", 'from': 0.075, 'to': 0.940, 'axis': 'width',
               'note': "the frame's bottom edge cuts the table before its widest row: this is the widest row that shows, so the true number is larger"},
    'e_card': {'what': 'one card in his hand, its long edge', 'len': 0.086, 'axis': 'height'},
    'e_fan': {'what': 'the fan of cards in his hand, top to bottom', 'from': 0.535, 'to': 0.640, 'axis': 'height'},
    'e_hand': {'what': 'his flat hand on the rail, cuff to the tip of the middle finger', 'len': 0.102, 'axis': 'height',
               'note': 'the hand lies towards the camera, so it shows shorter than it is'},
    'f_h': {'what': 'his whiskey glass, height', 'from': 0.631, 'to': 0.715, 'axis': 'height'},
    'f_w': {'what': 'his whiskey glass, width at the rim', 'from': 0.563, 'to': 0.601, 'axis': 'width'},
}

# the camera (the same as eyes_v1.py)
cam = E['camera']
cam_y, eye_h = cam['from (his frame)'][1], cam['from (his frame)'][2]
p = math.radians(cam['pitchDeg'])
tanv = math.tan(math.radians(cam['fovUprightDeg']) / 2)
fw, fh = C['formats']['seatStill']['width'], C['formats']['seatStill']['height']
aspect = fw / fh


def at(x, y, z):
    """A point in his frame -> (share of the width from the left, share of the height from the top, depth in m)."""
    dy, dz = y - cam_y, z - eye_h
    f = dy * math.cos(p) + dz * math.sin(p)
    u = -dy * math.sin(p) + dz * math.cos(p)
    return 0.5 + (x / f) / (2 * tanv * aspect), 0.5 - (u / f) / (2 * tanv), f


def tall(metres, depth):
    return metres / (2 * tanv * depth)


def wide(metres, depth):
    return metres / (2 * tanv * aspect * depth)


# the still
im = np.asarray(Image.open(os.path.join(OUT, 'stills', 'seated.film.v1cam.png')).convert('RGB')).astype(int)
H, W, _ = im.shape
r, g, b = im[:, :, 0], im[:, :, 1], im[:, :, 2]
grey = (abs(r - g) < 10) & (abs(g - b) < 10)            # the plain backdrop (and its shadows)
table = (g > r + 15) & (g > b + 15)                     # the green stand-in table
man = ~grey & ~table


def widest(mask, row0, row1):
    best = (0.0, None, None, None)
    for row in range(max(0, int(row0 * H)), min(H, int(row1 * H))):
        cols = np.where(mask[row])[0]
        if len(cols) and (cols.max() - cols.min()) / W > best[0]:
            best = ((cols.max() - cols.min() + 1) / W, cols.min() / W, (cols.max() + 1) / W, row / H)
    return best


hip = B['hipAboveSeatM']
row_now = next(v for k, v in E['rows'].items() if abs(float(k.split()[-1]) - hip) < 1e-6)
top_px = np.where(man.any(1))[0].min() / H
chin, eyes = row_now['chin'], row_now['eyes']
t_rows = np.where(table.any(1))[0]
rim_seen = t_rows.min() / H
# the table, in his frame (the same numbers as the build's stand-in: layout.ts through body.json's sources)
edge_y, rail_z, felt_z = -0.259, 0.752, 0.74
rim_row = at(0, edge_y, rail_z)[1]
sleeves = widest(man, chin, rim_seen + 0.02)
head = widest(man, top_px, eyes + 0.3 * (chin - eyes))
tw = widest(table, 0, 1)
hold = A['poses']['home']['L']['hold']        # the home pose's left hand, where the cards are held
card_len = 0.087                            # the table's card (0.0605 x 0.087 m; the lead's ruling keeps it)
hand_len = R['sizes'].get('handLengthM') or next(v for k, v in R['sizes'].items() if k.lower().startswith('hand'))
d_card = at(*hold)[2]
# the glass: size from src/scenes/table/kinds.ts (0.078 across, 0.085 high), place from layout.ts glass.Sal [0.219, -0.38]
GLASS = {'across': 0.078, 'high': 0.085, 'room': [0.219, -0.38]}
seat_room_z = B['sources']['seatPlaceRoom'][1]
gy = -(GLASS['room'][1] - seat_room_z)
d_glass = at(GLASS['room'][0], gy, felt_z + GLASS['high'] / 2)[2]

build = {
    'a': {'len': round(sleeves[0], 4), 'how': f'MEASURED on the still: widest row of the man between his chin and the rail, row {sleeves[3]:.3f}, {sleeves[1]:.3f} to {sleeves[2]:.3f}'},
    'a2': {'len': None, 'how': 'not measured apart: the build is widest at the sleeves too'},
    'b': {'len': round(chin - top_px, 4), 'how': f'top MEASURED on the still ({top_px:.3f}), chin WORKED OUT ({chin:.3f})'},
    'c': {'len': round(head[0], 4), 'how': f'MEASURED on the still: widest row of the head above the mouth, row {head[3]:.3f}, {head[1]:.3f} to {head[2]:.3f}'},
    'd_row': {'row': round(rim_row, 4), 'how': f"WORKED OUT: the rail's top nearest him (y {edge_y}, z {rail_z}) on the centre line; the highest table row that shows beside him on the still is {rim_seen:.3f}"},
    'd_wide': {'len': round(tw[0], 4), 'how': f'MEASURED on the still: widest row of the table, row {tw[3]:.3f}, {tw[1]:.3f} to {tw[2]:.3f}' + (' (it runs out of the frame)' if tw[1] <= 0.001 or tw[2] >= 0.999 else ' (all of it inside the frame)')},
    'e_card': {'len': round(tall(card_len, d_card), 4), 'how': f'WORKED OUT: a card {card_len} m long, upright at the hold point of his left hand, {d_card:.3f} m from the camera'},
    'e_fan': {'len': None, 'how': 'not measured: the stand-in fan of the stills is not the table\'s cards'},
    'e_hand': {'len': round(tall(hand_len, d_card), 4), 'how': f'WORKED OUT: his hand {hand_len} m long, flat to the camera at the same distance (so the longest it can show)'},
    'f_h': {'len': round(tall(GLASS['high'], d_glass), 4), 'how': f"WORKED OUT: the table's glass ({GLASS['high']} m high, kinds.ts) at layout.ts glass.Sal, {d_glass:.3f} m from the camera; the glass is not in the body's still"},
    'f_w': {'len': round(wide(GLASS['across'], d_glass), 4), 'how': f"WORKED OUT: the same glass, {GLASS['across']} m across"},
}

rows = []
for k, v in V1.items():
    bv = build[k]
    if v['axis'] == 'row':
        rows.append({'key': k, 'what': v['what'], 'axis': 'row', 'V1': v['row'], 'build': bv['row'], 'V1 over build': None,
                     'V1 minus build': round(v['row'] - bv['row'], 4), 'how': bv['how'], 'note': v.get('note', '')})
        continue
    lv = round(v['len'] if 'len' in v else v['to'] - v['from'], 4)
    rows.append({'key': k, 'what': v['what'], 'axis': v['axis'], 'V1': lv, 'build': bv['len'],
                 'V1 over build': round(lv / bv['len'], 3) if bv['len'] else None, 'how': bv['how'], 'note': v.get('note', '')})
out = {'about': "Shares of the frame. V1 READ off a copy; build MEASURED on the still or WORKED OUT through V1's fitted camera.",
       'hipAboveSeatM': hip, 'camera': cam, 'still': [W, H], 'rows': rows}
json.dump(out, open(os.path.join(OUT, 'frame_v1.json'), 'w'), indent=1)
for x in rows:
    print(f"{x['key']:7s} V1 {x['V1']}  build {x['build']}  ratio {x['V1 over build']}  | {x['what']} | {x['how']}")
