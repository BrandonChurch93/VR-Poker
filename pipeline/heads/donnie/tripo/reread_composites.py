#!/usr/bin/env python3
"""reread_composites.py: reads again the three readings of the head files alone that are kept as one json for the two tiers
(lips_bands_along_the_skin.json by lip_profile.py, doubled_pairs_in_front_of_the_skin_at_the_laugh.json by doubled_rows_cover.py,
shape_normals_at_the_laugh_and_the_blink.json by shape_normals.py). It changes no head file and judges nothing.

    python3 reread_composites.py --old-film A.glb --old-rough B.glb --record STILL.png.record.json --work /tmp/rr/c [--write]

For each json and tier it takes the reader's arguments from the json itself (the mixes, the cuts, the faces, the box), runs the reader
with them on the head file the json names (--old-film / --old-rough, copies outside git, each checked against the sha256 written in the
json) and says whether that run gives the json's own numbers back (so the arguments are the ones the json was read with); then runs
the reader with the same arguments on this folder's head file and says every number that differs. With --write the tier's entry is
replaced by the new run's (keys the reader does not write at the entry's top are kept as they stand; the lips' heightAsPartOfTheMustachesWidth is the
run's heightMm over the json's mustacheRestWidthMm, written where the json has it). Where the old run gives the json's numbers back and the
new run equals the old run, the entry stands whole and only its headSha256 changes. --pairs-trace film=T.json,rough=T.json hands
doubled_rows_cover.py trace_box.py's trace of a box of the laugh's still of this folder's head file (its page reading). --record is a still's record for
doubled_rows_cover.py's --eye-from-record (the seat's camera put into the head's frame)."""
import argparse, json, os, subprocess, sys, hashlib
ap = argparse.ArgumentParser(); ap.add_argument('--old-film', required=True); ap.add_argument('--old-rough', required=True); ap.add_argument('--record', required=True)
ap.add_argument('--work', required=True); ap.add_argument('--write', action='store_true'); ap.add_argument('--pairs-trace', default=''); ap.add_argument('--rest-heights', action='store_true'); a = ap.parse_args()
TR = dict(kv.split('=') for kv in a.pairs_trace.split(',') if kv)
D = os.path.dirname(os.path.abspath(__file__)); os.makedirs(a.work, exist_ok=True); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
OLD = dict(film=a.old_film, rough=a.old_rough); NEW = {t: os.path.join(D, 'donnie-head.%s.glb' % t) for t in OLD}
def diffs(x, y, p='', out=None, skip=('headSha256', 'head', 'viewer')):
    out = [] if out is None else out
    if isinstance(x, dict) and isinstance(y, dict):
        for k in sorted(set(x) | set(y)):
            if k in skip: continue
            if k not in x or k not in y: out.append((p + '/' + k, 'only in one')); continue
            diffs(x[k], y[k], p + '/' + k, out, skip)
    elif isinstance(x, list) and isinstance(y, list) and len(x) == len(y):
        for i, (u, v) in enumerate(zip(x, y)): diffs(u, v, p + '/%d' % i, out, skip)
    elif x != y: out.append((p, x, y))
    return out
def run(args, out):
    r = subprocess.run([sys.executable] + args, cwd=D, capture_output=True, text=True)
    if r.returncode: sys.exit('failed: %s\n%s' % (' '.join(args)[:300], r.stderr[-1200:]))
    return json.load(open(out))
said = {}
for name, f in [('lips', 'lips_bands_along_the_skin.json'), ('pairs', 'doubled_pairs_in_front_of_the_skin_at_the_laugh.json'), ('normals', 'shape_normals_at_the_laugh_and_the_blink.json')]:
    J = json.load(open(os.path.join(D, f))); said[f] = {}
    for t in ('film', 'rough'):
        e = J['tiers'][t]; res = {}
        for which, glb in (('old', OLD[t]), ('new', NEW[t])):
            o = os.path.join(a.work, '%s.%s.%s.json' % (name, t, which)); m = os.path.join(a.work, '%s.%s.args.json' % (name, t))
            if name == 'lips':
                json.dump(e['mixes'] if not all(isinstance(v, dict) and 'mix' in v for v in e['mixes'].values()) else {k: v['mix'] for k, v in e['mixes'].items()}, open(m, 'w'))
                res[which] = run(['lip_profile.py', '--head', glb, '--x', ','.join(k.lstrip('+') for k in e['cuts']), '--mixes', m, '--report', o], o)
            elif name == 'pairs':
                res[which] = run(['doubled_rows_cover.py', '--glb', glb, '--mixes', json.dumps({k: v['mix'] for k, v in e['mixes'].items()}), '--eye-from-record', a.record, '--near', str(e['nearMm']), '--out', o] + (['--page-trace', TR[t], '--page-trace-mix', 'laughPeak'] if which == 'new' and t in TR else []), o)
            else:
                json.dump({k: v['shapes'] for k, v in e['faces'].items()}, open(m, 'w'))
                res[which] = run(['shape_normals.py', '--head', glb, '--faces', m, '--box', ','.join(str(v) for v in e['boxMm']), '--report', o], o)
        kept = {k: v for k, v in e.items() if k not in res['old']}
        if name == 'lips':
            def part(old, new, w):
                for k, v in old.items():
                    if k == 'heightAsPartOfTheMustachesWidth': new[k] = round(new['heightMm'] / w, 4)
                    elif a.rest_heights and k == 'restHeightMm': new[k] = round(abs(new['restYMm'][0] - new['restYMm'][1]), 2)   # --rest-heights: the two rest keys the json carries beside lip_profile.py's, by their rule (the span of restYMm; over the mustache's rest width)
                    elif a.rest_heights and k == 'restHeightAsPartOfTheMustachesWidth': new[k] = round(round(abs(new['restYMm'][0] - new['restYMm'][1]), 2) / w, 4)
                    elif isinstance(v, dict) and isinstance(new.get(k), dict): part(v, new[k], w)
            part(e, res['new'], e['mustacheRestWidthMm']); part(e, res['old'], e['mustacheRestWidthMm'])
        back = diffs({k: v for k, v in e.items() if k in res['old']}, res['old']); moved = diffs(res['old'], res['new'])
        said[f][t] = dict(jsonNames=e['headSha256'][:8], oldFile=sha(OLD[t])[:8], newFile=sha(NEW[t])[:8], oldRunAgainstTheJson=len(back), oldRunAgainstTheJsonFirst=[str(b)[:200] for b in back[:6]],
                          newRunAgainstTheOldRun=len(moved), newRunAgainstTheOldRunFirst=[str(b)[:200] for b in moved[:12]], keysKept=sorted(kept))
        if a.write:
            if not moved and e['headSha256'] == sha(OLD[t]) and not [b for b in back if b[1] != 'only in one']:
                n = dict(e)   # every number of the new run is the old run's and the old run gives the json back: the entry stands, hand-added keys and all
            else:
                if name == 'lips' and [b for b in back if b[1] == 'only in one']: sys.exit('lips, %s: the json holds keys lip_profile.py does not write and the numbers moved; compose by hand' % t)
                n = dict(res['new']); n.update(kept)
            n['head'] = 'donnie-head.%s.glb' % t; n['headSha256'] = sha(NEW[t]); J['tiers'][t] = n
    if a.write: json.dump(J, open(os.path.join(D, f), 'w'), indent=1)
json.dump(said, open(os.path.join(a.work, 'said.json'), 'w'), indent=1); print(json.dumps(said, indent=1)[:6000])
