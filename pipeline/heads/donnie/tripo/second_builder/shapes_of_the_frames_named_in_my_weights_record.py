#!/usr/bin/env python3
"""shapes_of_the_frames_named_in_my_weights_record.py (second builder; Dec 11, after B6635): the whole face a
line file holds at each frame my weights record names. A READ of files; it changes none.

  python3 -B shapes_of_the_frames_named_in_my_weights_record.py --root TREE --weights W.json --out OUT.json

W.json is a record of viseme_and_jaw_weights_in_donnies_line_files.py: for each viseme its cell "at" names a
line file's id and a frame (the frame, first met, with the greatest jawOpen byte while that viseme stands at
byte 128 or over). For each, this reads TREE/public/faces/ID.json and writes that frame's shapes as the earlier
tool widest_speech_frame_of_donnies_lines.py does: value = byte / 255, jawOpen multiplied by the scale of
src/faces/face.ts (DONNIE_SPEECH_JAW_SCALE), every eyeLook shape left out, zero values left out. NOT applied:
the page's other rules on a spoken frame (beat floor, caps, eases, rest's adds). So the shapes are the file's
frame, not a measurement of what the page draws at that frame.
"""
import argparse, base64, json, os, re
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--weights', required=True); ap.add_argument('--out', required=True)
a = ap.parse_args()
m = re.search(r'const DONNIE_SPEECH_JAW_SCALE = ([0-9.]+);', open(os.path.join(a.root, 'src/faces/face.ts')).read())
if not m: raise SystemExit('DONNIE_SPEECH_JAW_SCALE not found in src/faces/face.ts')
scale = float(m.group(1))
w = json.load(open(a.weights)); out = {}
for vis, p in w['visemes'].items():
    fid, fr = p['at']
    d = json.load(open(os.path.join(a.root, 'public/faces', fid + '.json')))
    if d.get('man') != 'Donnie' or d.get('kind') != 'line': raise SystemExit(fid + ' is not a line of Donnie')
    sh = {}
    for k, c in d['curves'].items():
        if k.startswith('eyeLook'): continue
        b = int(c) if isinstance(c, (int, float)) else base64.b64decode(c)[fr]
        if b == 0: continue
        v = b / 255 * (scale if k == 'jawOpen' else 1.0)
        sh[k] = round(v, 4)
    if round(sh.get(vis, 0) * 255) < 128: raise SystemExit('%s is under byte 128 at %s frame %d' % (vis, fid, fr))
    out[vis] = {'file': 'public/faces/%s.json' % fid, 'id': fid, 'frame': fr, 'frames': d['frames'], 'jawScale': scale, 'shapes': sh}
json.dump({'tool': 'pipeline/heads/donnie/tripo/second_builder/shapes_of_the_frames_named_in_my_weights_record.py',
           'root': a.root, 'weights': a.weights, 'frames': out,
           'notApplied': 'beat floor, caps, eases and the adds of rest that the page lays on a spoken frame'}, open(a.out, 'w'), indent=1)
print('frames', len(out))
