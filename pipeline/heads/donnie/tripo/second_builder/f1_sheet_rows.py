#!/usr/bin/env python3
"""f1_sheet_rows.py: the rows file for lot_sheet.py of the frown trial's sheet (B3582 (2)): the head files of --heads in every row (the pair
in hand and the trials; lot_sheet.py draws the lot), 12 rows: rough then film; in each tier the scowl, line A6.79's frame 171 and frame 128, each at 26.3 (the mouth) and at 70
(the head and the collar). At the left of a scowl row a copy of F3's scowling face, of the other rows a copy of F3's laughing face,
each at its own px. It draws nothing and judges nothing.

    python3 -B f1_sheet_rows.py --stills DIR --heads p,f1,m15,f1m15 --faces faces.json --f3 /tmp/ap/F3.png --out rows.json"""
import argparse, json
ap = argparse.ArgumentParser()
for k in ('stills', 'heads', 'faces', 'f3', 'out'): ap.add_argument('--' + k, required=True)
a = ap.parse_args(); assert '/references/' not in a.f3; F = json.load(open(a.faces)); rows = []
SEAT = 'from the seat (0,1.25,0.898 aimed at 0.827,1.26,0), llvmpipe, 1600x900, the look held on the player'
CUT = {'26.3': ('the mouth', [580, 440, 1020, 680]), '70': ('the head and the collar', [587, 330, 1027, 570])}
LEFT = {'scowl': dict(still=a.f3, box=[376, 1280, 816, 1520], says="a copy of F3's scowling face at its own px (not enlarged); F3 is the scowl at its own size, not this angle"),
        'line': dict(still=a.f3, box=[1580, 400, 2020, 640], says="a copy of F3's laughing face at its own px (not enlarged); F3 is the laugh at its own size, not this frame nor this angle")}
SAY = {'scowl': "his scowl at the top temper step as tests/faces.smile-scowl.test.ts samples it (faceAt, temper 3 of 3, tick 200; the eye look left to the page): ",
       'f171': "line A6.79 at frame 171 (public/faces/A6.79.json, each curve's byte over 255: ", 'f128': "line A6.79 at frame 128 (public/faces/A6.79.json, each curve's byte over 255: "}
for tier in ('rough', 'film'):
    for fk in ('scowl', 'f171', 'f128'):
        for fov in ('26.3', '70'):
            what, box = CUT[fov]
            rows.append(dict(says='%s, %s%s), %s handed to setCamera, %s, %s, cut %d,%d to %d,%d' % (tier, SAY[fk], json.dumps(F['faces'][fk]), fov, SEAT, what, box[0], box[1], box[2], box[3]),
                             box=box, times=1, stills=['%s/%s.%s.%s.%s.png' % (a.stills, hk, tier, fk, fov) for hk in a.heads.split(',')], left=LEFT['scowl' if fk == 'scowl' else 'line']))
json.dump(rows, open(a.out, 'w'), indent=1); print(len(rows), 'rows')
