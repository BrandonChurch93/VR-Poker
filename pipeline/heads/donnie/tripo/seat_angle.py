"""seat_angle.py: what upright angle a still of ring_still.mjs has, read from the picture itself (numpy, PIL; no render).

    python3 seat_angle.py MARKED_STILL.png [--report x.json]

MARKED_STILL is a still of pupil_mark.py's marked copy (pupil green, iris blue) drawn by ring_still.mjs with the seat's flags; its record
beside it carries the camera's place and aim, the picture's size and the two eyeballs' middles in the room (eyeballsMiddlesInTheRoomM).
The reader lays a pinhole camera at the place, aimed at the aim, up (0,1,0), and asks: at which focal length (in px) do the two balls' middles
fall as far apart in the picture as the two marked pupils' middles are? The pupil sits on the ball's surface, off the middle by the gaze, so
the two answers bracket the truth by the gaze's difference between the eyes: the record's balls' turn gives that and the reader says the
error it reckons from it. From the focal length: the upright angle 2 atan(H / 2f) and the level angle 2 atan(W / 2f), beside the number
that was handed to the page's setCamera. It does not read the page's code.
"""
import argparse, json, math
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('still'); ap.add_argument('--report', default=''); a = ap.parse_args()
r = json.load(open(a.still + '.record.json')); cam = r['camera']; W, H = r['px']; balls = r['eyeballsMiddlesInTheRoomM']
c = np.asarray(Image.open(a.still).convert('RGB'), float); R, G, B = c[..., 0], c[..., 1], c[..., 2]; pup = (G > 40) & (G > 2 * R) & (G > 2 * B)
cols = np.where(pup.any(0))[0]; cut = int(cols[int(np.argmax(np.diff(cols)))]) + 1; mids = []
for s, e in ((0, cut), (cut, W)):
    ys, xs = np.where(pup[:, s:e]); mids.append([float(xs.mean()) + s, float(ys.mean())])
px = math.hypot(mids[0][0] - mids[1][0], mids[0][1] - mids[1][1])
P = np.array(cam['placeM'], float); fwd = np.array(cam['aimM'], float) - P; fwd /= np.linalg.norm(fwd); right = np.cross(fwd, [0, 1, 0]); right /= np.linalg.norm(right); up = np.cross(right, fwd)
proj = lambda q: (np.dot(np.array(q, float) - P, right) / np.dot(np.array(q, float) - P, fwd), np.dot(np.array(q, float) - P, up) / np.dot(np.array(q, float) - P, fwd))
u = [proj(balls[n]) for n in ('eyeball_L', 'eyeball_R')]; t = math.hypot(u[0][0] - u[1][0], u[0][1] - u[1][1]); f = px / t
depth = float(np.mean([np.dot(np.array(balls[n], float) - P, fwd) for n in balls])); apart = float(np.linalg.norm(np.array(balls['eyeball_L']) - np.array(balls['eyeball_R'])))
turn = r.get('ballsTurnAtTheStillDeg') or {}; d = abs(math.sin(math.radians(turn.get('eyeball_L', {}).get('toHisLeft', 0))) - math.sin(math.radians(turn.get('eyeball_R', {}).get('toHisLeft', 0))))
err = d * 0.0236 / max(apart, 1e-9)  # the pupils' middles ride a ball of about 23.6 mm (pupil_mark.py's report); their shift differs by this share of the balls' distance
out = dict(tool='pipeline/heads/donnie/tripo/seat_angle.py', still=a.still, numberHandedToSetCamera=cam['fovDeg'], pxOfThePicture=[W, H], pupilsMiddlesPx=[[round(v, 1) for v in m] for m in mids], pupilsApartPx=round(px, 1),
           ballsApartM=round(apart, 4), ballsDepthFromTheCameraM=round(depth, 3), focalPx=round(f, 1), uprightAngleDeg=round(2 * math.degrees(math.atan(H / 2 / f)), 2), levelAngleDeg=round(2 * math.degrees(math.atan(W / 2 / f)), 2),
           reckonedErrorShare=round(err, 3), timesTheSeats70DegreesUpright=round(math.tan(math.radians(35)) / (H / 2 / f), 2))
print(json.dumps(out))
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
