#!/usr/bin/env python3
"""chin_line_frames_px_by_the_bodys_draw.py: a READER of two records (B6437 (3), read 5). It runs no draw and changes nothing.

    python3 -B second_builder/chin_line_frames_px_by_the_bodys_draw.py [--frames 171,119] [--out r.json]

The first builder's records chin_px_at_line_A6.79_{film,rough}.json are chin_px_by_part.py's own output with --line
public/faces/A6.79.json on the page's dumps. For each tier, each pose and angle of the record and each asked frame of the line this
prints the counted px and every part of `theBodys` the record holds (the body's draw first on the px; for rough, where the body is
one draw, the film body's draw nearest in the room when the record carries it), and adds them over the poses. It judges nothing."""
import argparse, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE)
ap = argparse.ArgumentParser(); ap.add_argument('--frames', default='171,119'); ap.add_argument('--out', default=''); a = ap.parse_args()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/chin_line_frames_px_by_the_bodys_draw.py', tiers={})
for tier in ('film', 'rough'):
    p = os.path.join(UP, 'chin_px_at_line_A6.79_%s.json' % tier); d = json.load(open(p)); T = dict(record=os.path.basename(p), recordSha256=hashlib.sha256(open(p, 'rb').read()).hexdigest(), headSha256=d['headSha256'], laid=d.get('laid'), filmDump=d.get('filmDump'), frames={})
    for f in a.frames.split(','):
        name = 'line A6.79 frame %s' % f; F = dict(posesWithAPx=0, counted=0, sums={}, poses=[])
        for q in d['poses']:
            v = (q.get('otherFacesLaidAtThisLook') or {}).get(name)
            if v is None: F['poses'].append(dict(pose=q['pose'], fovDeg=q['fovDeg'], counted=None)); continue
            F['counted'] += v['counted']; F['posesWithAPx'] += 1 if v['counted'] else 0; row = dict(pose=q['pose'], fovDeg=q['fovDeg'], counted=v['counted'])
            for part, m in (v.get('theBodys') or {}).items():
                if isinstance(m, dict) and all(isinstance(x, (int, float)) for x in m.values()):
                    row[part] = m; s = F['sums'].setdefault(part, {})
                    for k, x in m.items(): s[k] = s.get(k, 0) + x
            F['poses'].append(row)
        T['frames'][f] = F; print(tier, d['headSha256'][:8], 'frame', f, 'counted over', len(d['poses']), 'poses:', F['counted'], 'in', F['posesWithAPx'], 'poses;', json.dumps(F['sums']))
    out['tiers'][tier] = T
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
