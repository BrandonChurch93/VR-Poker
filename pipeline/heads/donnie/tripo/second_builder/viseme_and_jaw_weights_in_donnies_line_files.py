#!/usr/bin/env python3
"""viseme_and_jaw_weights_in_donnies_line_files.py (second builder; Dec 11, after B6635): what weights the
visemes and jawOpen hold, frame by frame, in Donnie's spoken line files. A READ of files; it changes none.

  python3 -B viseme_and_jaw_weights_in_donnies_line_files.py --root TREE --out OUT.json

Reads TREE/public/faces/*.json (format 1: a curve is base64 bytes, one a frame, value = byte / 255, or one
whole number held on every frame). Takes the files whose man is Donnie and kind is line. The jaw's scale on
speech is read from TREE/src/faces/face.ts (DONNIE_SPEECH_JAW_SCALE). NOT applied: the page's other rules on
a spoken frame (beat floor, caps, eases, rest's adds). So these are the files' frames, not a measurement of
what the page draws.
"""
import argparse, base64, glob, json, os, re
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--out', required=True)
a = ap.parse_args()
m = re.search(r'const DONNIE_SPEECH_JAW_SCALE = ([0-9.]+);', open(os.path.join(a.root, 'src/faces/face.ts')).read())
if not m: raise SystemExit('DONNIE_SPEECH_JAW_SCALE not found in src/faces/face.ts')
scale = float(m.group(1))
def curve(c, n):
    if isinstance(c, (int, float)): return [int(c)] * n
    b = base64.b64decode(c)
    if len(b) != n: raise SystemExit('a curve of %d bytes on %d frames' % (len(b), n))
    return list(b)
files = 0; frames = 0; withViseme = 0; two02 = 0; two05 = 0; jawMax = 0; jawMaxAt = None; sumMax = 0; sumMaxAt = None
per = {}
for f in sorted(glob.glob(os.path.join(a.root, 'public/faces/*.json'))):
    if os.path.basename(f) == 'index.json': continue
    d = json.load(open(f))
    if d.get('man') != 'Donnie' or d.get('kind') != 'line': continue
    files += 1; n = d['frames']; cu = {k: curve(v, n) for k, v in d['curves'].items()}
    vis = {k: v for k, v in cu.items() if k.startswith('viseme_')}; jaw = cu.get('jawOpen', [0] * n)
    for k in vis: per.setdefault(k, {'files': 0, 'greatestByte': 0, 'framesAt128OrOver': 0, 'framesAt255': 0,
                                     'greatestJawByteWhileAt128OrOver': 0, 'at': None})['files'] += 1
    for i in range(n):
        frames += 1
        if jaw[i] > jawMax: jawMax = jaw[i]; jawMaxAt = [d['id'], i]
        on = {k: v[i] for k, v in vis.items() if v[i] > 0}
        if on: withViseme += 1
        if sum(1 for v in on.values() if v >= 51) >= 2: two02 += 1
        if sum(1 for v in on.values() if v >= 128) >= 2: two05 += 1
        s = sum(on.values())
        if s > sumMax: sumMax = s; sumMaxAt = [d['id'], i]
        for k, v in on.items():
            p = per[k]
            if v > p['greatestByte']: p['greatestByte'] = v
            if v == 255: p['framesAt255'] += 1
            if v >= 128:
                p['framesAt128OrOver'] += 1
                if jaw[i] > p['greatestJawByteWhileAt128OrOver']:
                    p['greatestJawByteWhileAt128OrOver'] = jaw[i]; p['at'] = [d['id'], i]
for k, p in per.items():
    p['greatest'] = round(p['greatestByte'] / 255, 4)
    p['greatestJawOfTheFileWhileAt128OrOver'] = round(p['greatestJawByteWhileAt128OrOver'] / 255, 4)
    p['thatJawTimesTheScale'] = round(p['greatestJawByteWhileAt128OrOver'] / 255 * scale, 4)
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/viseme_and_jaw_weights_in_donnies_line_files.py',
       'root': a.root, 'lineFilesRead': files, 'frames': frames, 'jawScale': scale,
       'framesWithAnyViseme': withViseme, 'framesWithTwoOrMoreVisemesAtByte51OrOver': two02,
       'framesWithTwoOrMoreVisemesAtByte128OrOver': two05,
       'greatestJawByte': jawMax, 'greatestJawOfTheFile': round(jawMax / 255, 4),
       'greatestJawTimesTheScale': round(jawMax / 255 * scale, 4), 'greatestJawAt': jawMaxAt,
       'greatestSumOfVisemeBytesInAFrame': sumMax, 'greatestSumAsWeight': round(sumMax / 255, 4), 'greatestSumAt': sumMaxAt,
       'visemes': dict(sorted(per.items())),
       'notApplied': 'beat floor, caps, eases and the adds of rest that the page lays on a spoken frame'}
json.dump(out, open(a.out, 'w'), indent=1)
print('files', files, 'frames', frames, 'visemes', len(per))
