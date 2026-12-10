#!/usr/bin/env python3
"""widest_speech_frame_of_donnies_lines.py (second builder; B5893 (2), Dec 10): the frame of Donnie's spoken lines with the greatest jawOpen.

  python3 -B widest_speech_frame_of_donnies_lines.py --root TREE --out OUT.json

Reads TREE/public/faces/*.json (format 1: curves are base64 bytes, value = byte / 255, or one held whole number). Of the files whose
man is Donnie and kind is line it takes the frame with the greatest jawOpen byte (first met on a tie, files by name). It writes that
frame's shapes with jawOpen multiplied by 0.62 (DONNIE_SPEECH_JAW_SCALE of src/faces/face.ts, read from TREE and refused if not found
there), every eyeLook shape left out, zero values left out. NOT applied: the page's other rules on a spoken frame (beat floor, caps,
eases, rest's adds). So the shapes are the file's frame, not a measurement of what the page draws at that frame.
"""
import argparse, base64, glob, json, os, re
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
src = open(os.path.join(a.root, 'src/faces/face.ts')).read()
m = re.search(r'const DONNIE_SPEECH_JAW_SCALE = ([0-9.]+);', src)
if not m: raise SystemExit('DONNIE_SPEECH_JAW_SCALE not found in src/faces/face.ts')
scale = float(m.group(1))
best = None; files = 0; kinds = {}
for f in sorted(glob.glob(os.path.join(a.root, 'public/faces/*.json'))):
    if os.path.basename(f) == 'index.json': continue
    d = json.load(open(f))
    if d.get('man') != 'Donnie': continue
    kinds[d.get('kind')] = kinds.get(d.get('kind'), 0) + 1
    if d.get('kind') != 'line': continue
    files += 1
    c = d.get('curves', {}).get('jawOpen')
    if c is None: continue
    b = [c] if isinstance(c, int) else list(base64.b64decode(c))
    top = max(b); fr = b.index(top)
    if best is None or top > best[0]: best = (top, fr, f, d)
top, fr, f, d = best
shapes = {}
for name, c in d['curves'].items():
    if name.startswith('eyeLook'): continue
    v = c if isinstance(c, int) else list(base64.b64decode(c))[min(fr, d['frames'] - 1)]
    v = v / 255.0
    if name == 'jawOpen': v *= scale
    if v: shapes[name] = round(v, 4)
word = [w[2] for w in d.get('words', []) if w[0] <= fr <= w[1]]
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/widest_speech_frame_of_donnies_lines.py', 'root': a.root, 'donnieFilesByKind': kinds, 'lineFilesRead': files,
       'file': os.path.relpath(f, a.root), 'id': d.get('id'), 'frame': fr, 'frames': d['frames'], 'hz': d.get('hz'), 'wordAtTheFrame': word,
       'jawOpenByte': top, 'jawOpenOfTheFile': round(top / 255.0, 4), 'jawScale': scale, 'shapes': shapes,
       'notApplied': 'beat floor, caps, eases and the adds of rest that the page lays on a spoken frame'}
json.dump(out, open(a.out, 'w'), indent=1)
print(out['id'], 'frame', fr, 'of', d['frames'], 'word', word, 'jawOpen byte', top, '=', out['jawOpenOfTheFile'], 'x', scale, '=', shapes.get('jawOpen'), '; line files read', files, '; shapes', len(shapes))
