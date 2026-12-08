#!/usr/bin/env python3
"""laugh_sheet_rows.py: the rows file for lot_sheet.py of a laugh sheet on FILM (B3731 (3)): the head files of --heads in every
row (the pair in hand and the trial, each as the join's fit lays the mouth in it; lot_sheet.py draws the lot), 3 rows: the
laugh at its peak at 26.3 (the mouth) and at 70 (the head and the collar), and the laugh's hold between its bursts at 26.3
(src/faces/live.ts on the join, Donnie's hold: the trial's shapes stand at 0.4 there). At the left of every row a copy of F3's
laughing face at its own px. Rough is not on it: the trial changes no rough file. It draws nothing and judges nothing.

    python3 -B laugh_sheet_rows.py --laugh26 DIR --laugh70 DIR --hold DIR --heads pF,u1F --f3 /tmp/ap/F3.png --out rows.json"""
import argparse, json
ap = argparse.ArgumentParser()
for k in ('laugh26', 'laugh70', 'hold', 'heads', 'f3', 'out'): ap.add_argument('--' + k, required=True)
a = ap.parse_args(); assert '/references/' not in a.f3; H = a.heads.split(',')
LAUGH = {"jawOpen": 0.6, "mouthSmileLeft": 1.0, "mouthSmileRight": 1.0, "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75, "mouthLowerDownLeft": 1.0, "mouthLowerDownRight": 1.0, "mouthUpperUpLeft": 0.25, "mouthUpperUpRight": 0.25, "browOuterUpLeft": 0.34, "browOuterUpRight": 0.38, "browInnerUp": 0.36}
HOLD = {"mouthSmileLeft": 0.75, "mouthSmileRight": 0.75, "cheekSquintLeft": 0.5, "cheekSquintRight": 0.5, "mouthLowerDownLeft": 0.4, "mouthLowerDownRight": 0.4, "browOuterUpLeft": 0.34, "browOuterUpRight": 0.38, "browInnerUp": 0.36}
SEAT = 'from the seat (0,1.25,0.898 aimed at 0.827,1.26,0), llvmpipe, 1600x900, the look held on the player'
FIT = "each head file as the join's fit lays the mouth in it"
LEFT = dict(still=a.f3, box=[1580, 400, 2020, 640], says="a copy of F3's laughing face at its own px (not enlarged); F3 is the laugh at its own size, not this angle")
rows = [dict(says='film, the laugh at its peak (laughPeakA62f: %s), %s, 26.3 handed to setCamera, %s, the mouth, cut 580,440 to 1020,680' % (json.dumps(LAUGH), FIT, SEAT), box=[580, 440, 1020, 680], times=1, stills=['%s/%s.film.laugh.png' % (a.laugh26, h) for h in H], left=LEFT),
        dict(says='film, the laugh at its peak (laughPeakA62f), %s, 70 handed to setCamera, %s, the head and the collar, cut 587,330 to 1027,570' % (FIT, SEAT), box=[587, 330, 1027, 570], times=1, stills=['%s/%s.film.laugh.70.png' % (a.laugh70, h) for h in H], left=LEFT),
        dict(says="film, the laugh's hold between its bursts (%s), %s, 26.3 handed to setCamera, %s, the mouth, cut 580,440 to 1020,680" % (json.dumps(HOLD), FIT, SEAT), box=[580, 440, 1020, 680], times=1, stills=['%s/%s.film.hold.png' % (a.hold, h) for h in H], left=LEFT)]
json.dump(rows, open(a.out, 'w'), indent=1); print(len(rows), 'rows')
