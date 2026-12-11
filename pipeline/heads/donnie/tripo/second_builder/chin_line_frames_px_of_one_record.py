#!/usr/bin/env python3
"""chin_line_frames_px_of_one_record.py: a READER of one record (B6437 (3), read 5, rough by the film body's draw). It runs no
draw and changes nothing.

    python3 -B second_builder/chin_line_frames_px_of_one_record.py --record R.json [--frames 171,119] [--out r.json]

R.json is the first builder's chin_px_by_part.py's own output with --line public/faces/A6.79.json (and, for rough, --film-dump).
It is chin_line_frames_px_by_the_bodys_draw.py's count on a record named by path (that file reads the two records of the folder
only and is not changed behind its sent numbers): for each asked frame of the line, each pose and angle, the counted px and every
part of `theBodys` whose values are numbers, added over the poses. It judges nothing."""
import argparse, hashlib, json
ap = argparse.ArgumentParser(); ap.add_argument('--record', required=True); ap.add_argument('--frames', default='171,119'); ap.add_argument('--out', default=''); a = ap.parse_args()
d = json.load(open(a.record))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/chin_line_frames_px_of_one_record.py', record=a.record, recordSha256=hashlib.sha256(open(a.record, 'rb').read()).hexdigest(),
           tier=d.get('tier'), headSha256=d.get('headSha256'), laid=d.get('laid'), filmDump=d.get('filmDump'), body=d.get('body'), checkout=d.get('checkout'), frames={})
for f in a.frames.split(','):
    name = 'line A6.79 frame %s' % f; F = dict(posesWithAPx=0, posesRead=0, posesWithoutTheFrame=0, counted=0, sums={}, poses=[])
    for q in d['poses']:
        v = (q.get('otherFacesLaidAtThisLook') or {}).get(name)
        if v is None: F['posesWithoutTheFrame'] += 1; F['poses'].append(dict(pose=q['pose'], fovDeg=q['fovDeg'], counted=None)); continue
        F['posesRead'] += 1; F['counted'] += v['counted']; F['posesWithAPx'] += 1 if v['counted'] else 0; row = dict(pose=q['pose'], fovDeg=q['fovDeg'], counted=v['counted'])
        for part, m in (v.get('theBodys') or {}).items():
            if isinstance(m, dict) and all(isinstance(x, (int, float)) for x in m.values()):
                row[part] = m; s = F['sums'].setdefault(part, {})
                for k, x in m.items(): s[k] = s.get(k, 0) + x
        F['poses'].append(row)
    out['frames'][name] = F
    print('%s %s | poses read %d, without the frame %d, with a px %d | counted %d | %s' % (d.get('tier'), name, F['posesRead'], F['posesWithoutTheFrame'], F['posesWithAPx'], F['counted'], json.dumps(F['sums'])))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
