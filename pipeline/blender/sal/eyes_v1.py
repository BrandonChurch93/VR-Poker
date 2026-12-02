"""Where Sal's head lands in the view room.v1, for two seat numbers, beside the same three places read off a copy of V1.

  python3 pipeline/blender/sal/eyes_v1.py out/work/sal

The camera is the room's V1 view: from the player's eyes (config seat.eyeHeightM up, over layout SEATS.You.at), straight
ahead, FITTED.V1.pitch degrees down (src/scenes/room/fit.ts; copied below), upright angle config formats.seatFovDegrees.
Each number is a share of the frame's height, from the top. The head's top, eyes and chin come from the build's record
(the head builder's file, measured at build time). hipAboveSeatM is the only number changed between the two rows.
"""
import json
import math
import os
import sys

OUT = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
C = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))
B = json.load(open(os.path.join(HERE, 'body.json')))
R = json.load(open(os.path.join(OUT, 'record.seated.film.json')))
PITCH_DEG = -10.1                    # src/scenes/room/fit.ts FITTED.V1.pitch (copied Dec 2, 2026)
V1_READ = {'top': 0.262, 'eyes': 0.338, 'chin': 0.432}     # READ by eye off a grid of fiftieths over the copy of V1
eye_h = C['seat']['eyeHeightM']
fov = C['formats']['seatFovDegrees']
cam_y = -(B['stills']['youSeatRoomZ'] - B['sources']['seatPlaceRoom'][1])     # his frame: -Y is his front
p = math.radians(PITCH_DEG)


def share(y, z):
    """A point at (0, y, z) in his frame -> its share of the frame's height from the top."""
    dy, dz = y - cam_y, z - eye_h
    f = dy * math.cos(p) + dz * math.sin(p)
    u = -dy * math.sin(p) + dz * math.cos(p)
    return round(0.5 - (u / f) / (2 * math.tan(math.radians(fov) / 2)), 4)


head = R['head']


def chin_of(glb):
    """The chin in the head builder's file: the lowest point of the mesh `head` within 6 cm of its front and 2 cm of
    its middle, in metres under the eye line (the head file's origin). The roll under the chin hangs lower and is not it."""
    import struct
    import numpy as np
    f = open(glb, 'rb').read()
    n = struct.unpack('<I', f[12:16])[0]
    g = json.loads(f[20:20 + n])
    b0 = 20 + n + 8
    m = [m for m in g['meshes'] if m['name'] == 'head'][0]
    a = g['accessors'][m['primitives'][0]['attributes']['POSITION']]
    bv = g['bufferViews'][a['bufferView']]
    off = b0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    v = np.frombuffer(f[off:off + a['count'] * 12], dtype='<f4').reshape(-1, 3)
    fr = v[(v[:, 2] > v[:, 2].max() - 0.06) & (np.abs(v[:, 0]) < 0.02)]
    return float(fr[:, 1].min())


CHIN = chin_of(os.path.join(ROOT, head['from'].split('from ')[-1]))
eye_y = -B['eyeForwardOfHipsM']
now = B['hipAboveSeatM']
out = {'chinUnderEyesM (MEASURED on the head file)': round(CHIN, 4), 'camera': {'from (his frame)': [0, cam_y, eye_h], 'pitchDeg': PITCH_DEG, 'fovUprightDeg': fov}, 'V1 (read off the copy)': V1_READ, 'rows': {}}
for hip in (0.10, 0.023):
    ez = R['sizes']['eyeZ'] + (hip - now)
    row = {'eyeZ': round(ez, 4), 'top': share(eye_y + head['cy'], ez + head['top']), 'eyes': share(eye_y - 0.06, ez),
           'chin': share(eye_y - 0.05, ez + CHIN)}
    row['gap to V1'] = {k: round(row[k] - V1_READ[k], 4) for k in V1_READ}
    row['head, top to chin'] = round(row['chin'] - row['top'], 4)
    out['rows'][f'hipAboveSeatM {hip}'] = row
out['V1 head, top to chin'] = round(V1_READ['chin'] - V1_READ['top'], 4)
json.dump(out, open(os.path.join(OUT, 'eyes_v1.json'), 'w'), indent=1)
print(json.dumps(out, indent=1))
