#!/usr/bin/env python3
"""frames_each_shape_stands_in_beside_its_rows_in_a_box_by_record.py (second builder; Dec 12, after B6849):
a READER OF RECORDS AND LINE FILES. NO head file is read or made, no trial; the only file written is its own record (--out).

    python3 -B second_builder/frames_each_shape_stands_in_beside_its_rows_in_a_box_by_record.py \\
        --root TREE --record ROWS_AND_BYTES_RECORD.json --out r.json

A NEW FILE; no reader of mine is changed. --record is a record of my rows_and_bytes_of_a_row_on_every_shape_in_a_box_by_sum_
no_file_made.py (its byShape: rowsInTheBox per shape; its roomUnderTheBar). From --root's public/faces/*.json it takes Donnie's
line files as my every-frame readers do (man Donnie, kind line; curves that start with eyeLook left out) and counts, per shape
of the record, the frames in which its byte is not 0, the mean byte there and the greatest byte. It sets the two side by side,
shapes in the order of the frames they stand in, with the bytes of the shape's rows in the box as floats (14 B a row, the
record's own figure) and the running sum of those bytes, and says how many shapes from the top of that order go under the
record's room. It is a count, not a sum of normals and not a draw: it reads no mean off, supposes no cause, picks no set,
judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--record', required=True); ap.add_argument('--out', required=True); g = ap.parse_args()
rec = json.load(open(g.record)); by = rec['byShape']; room = rec['roomUnderTheBar']
st = {k: [0, 0, 0] for k in by}; files = 0; frames = 0; unknown = set()
for f in sorted(glob.glob(os.path.join(g.root, 'public/faces/*.json'))):
    if os.path.basename(f) == 'index.json': continue
    d = json.load(open(f))
    if d.get('man') != 'Donnie' or d.get('kind') != 'line': continue
    files += 1; n = d['frames']; frames += n
    for k, c in d['curves'].items():
        if k.startswith('eyeLook'): continue
        if k not in st: unknown.add(k); continue
        v = [int(c)] * n if isinstance(c, (int, float)) else list(base64.b64decode(c))
        nz = [b for b in v[:n] if b]
        st[k][0] += len(nz); st[k][1] += sum(nz); st[k][2] = max([st[k][2]] + nz)
rows = [dict(shape=k, framesItStandsIn=st[k][0], meanByteThere=round(st[k][1] / st[k][0], 1) if st[k][0] else None, greatestByte=st[k][2], rowsInTheBox=by[k]['rowsInTheBox'], bytesAsFloatsAt14=by[k]['rowsInTheBox'] * 14) for k in by]
rows.sort(key=lambda r: (-r['framesItStandsIn'], r['shape'])); run = 0; under = 0; still = True
for r in rows:
    run += r['bytesAsFloatsAt14']; r['runningBytesAsFloats'] = run
    if still and run <= room: under += 1
    else: still = False
inbox = [r for r in rows if r['rowsInTheBox'] > 0]
out = dict(tool=os.path.basename(__file__), firstLine='A COUNT FROM RECORDS AND LINE FILES; no head file read or made; it calls nothing MET', root=g.root, record=os.path.basename(g.record),
           recordSha256=hashlib.sha256(open(g.record, 'rb').read()).hexdigest(), lineFilesRead=files, framesRead=frames, curvesNamedThatAreNoShapeOfTheRecord=sorted(unknown), leftOut='curves that start with eyeLook',
           roomUnderTheBar=room, shapesOfTheRecord=len(rows), shapesWithARowInTheBox=len(inbox), rowsInTheBoxSummed=sum(r['rowsInTheBox'] for r in rows),
           shapesWithARowInTheBoxThatStandInNoFrame=[r['shape'] for r in inbox if r['framesItStandsIn'] == 0],
           rowsInTheBoxOfTheShapesThatStandInAFrame=sum(r['rowsInTheBox'] for r in inbox if r['framesItStandsIn'] > 0),
           bytesAsFloatsOfTheShapesThatStandInAFrame=sum(r['bytesAsFloatsAt14'] for r in inbox if r['framesItStandsIn'] > 0),
           shapesFromTheTopOfTheOrderWhoseRunningBytesGoUnderTheRoom=under, byShapeInTheOrderOfFrames=rows)
json.dump(out, open(g.out, 'w'), indent=1)
print('files', files, 'frames', frames, '| shapes', len(rows), 'with a row in the box', len(inbox), 'rows summed', out['rowsInTheBoxSummed'], '| stand in no frame', len(out['shapesWithARowInTheBoxThatStandInNoFrame']),
      '| rows of those that stand', out['rowsInTheBoxOfTheShapesThatStandInAFrame'], 'bytes', out['bytesAsFloatsOfTheShapesThatStandInAFrame'], '| room', room, 'from the top under it', under)
for r in inbox[:12]: print(r['shape'], r['framesItStandsIn'], r['meanByteThere'], r['rowsInTheBox'], r['runningBytesAsFloats'])
