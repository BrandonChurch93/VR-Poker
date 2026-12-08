#!/usr/bin/env python3
"""faces_files_jaw_alone.py: a READER (B3124: does the page ever show jawOpen 1 alone?). It reads the faces' files in public/faces/
(read only; a curve is one byte a frame or one byte held, value byte / 255, as src/faces/types.ts says) and tells, for each man:
files, the highest jawOpen in any frame, the frames with jawOpen of at least --at (0.9), and of those the frames where every other
shape whose name starts with mouth, viseme, jaw or cheek is under --other (0.1). It changes nothing and judges nothing.
What it cannot say: what a page that sets shapes by hand (a bench, a gate's still) shows; it reads the files only.

    python3 faces_files_jaw_alone.py [--faces ../../../../public/faces] [--out rows.json]"""
import argparse, base64, collections, glob, json, os
ap = argparse.ArgumentParser(); ap.add_argument('--faces', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../public/faces'))
ap.add_argument('--at', type=float, default=0.9); ap.add_argument('--other', type=float, default=0.1); ap.add_argument('--out'); a = ap.parse_args()
men = collections.defaultdict(lambda: dict(files=0, highestJawOpen=0.0, inFile=None, framesWithJawOpenAtLeast=0, ofThoseWithEveryOtherMouthShapeUnder=0))
for f in sorted(glob.glob(os.path.join(a.faces, '*.json'))):
    j = json.load(open(f))
    if not isinstance(j, dict) or 'curves' not in j: continue
    n = j['frames']; cur = {k: ([b / 255 for b in base64.b64decode(v)] if isinstance(v, str) else [v / 255] * n) for k, v in j['curves'].items()}
    m = men[j.get('man')]; m['files'] += 1; jo = cur.get('jawOpen', [0.0] * n)
    if max(jo) > m['highestJawOpen']: m['highestJawOpen'] = round(max(jo), 3); m['inFile'] = os.path.basename(f)
    oth = [k for k in cur if k != 'jawOpen' and k.startswith(('mouth', 'viseme', 'jaw', 'cheek'))]
    for i in range(min(n, len(jo))):
        if jo[i] >= a.at:
            m['framesWithJawOpenAtLeast'] += 1
            if max([cur[k][min(i, len(cur[k]) - 1)] for k in oth] or [0.0]) < a.other: m['ofThoseWithEveryOtherMouthShapeUnder'] += 1
out = dict(tool='pipeline/heads/donnie/tripo/faces_files_jaw_alone.py', jawOpenAtLeast=a.at, everyOtherUnder=a.other, men=dict(men))
print(json.dumps(out, indent=1))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
