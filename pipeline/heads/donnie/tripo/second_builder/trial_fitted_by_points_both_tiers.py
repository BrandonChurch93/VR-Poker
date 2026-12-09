"""trial_fitted_by_points_both_tiers.py (second builder; B5032 (2)): the folder's readings by POINTS of the pair's FITTED files, read
again for the pair that lies in the folder, by the folder's own tools with the arguments the standing jsons themselves hold.

    python3 -B second_builder/trial_fitted_by_points_both_tiers.py --fitted-film F.glb --fit-report-film F.json \
        --fitted-rough R.glb --fit-report-rough R.json [--join-tree /tmp/w/jn] [--says "..."] [--write]

Run from the folder pipeline/heads/donnie/tripo (inside a private view: the COPY). It runs, in this order:
  fitted_record.py                 fitted_by_the_joins_fit_film.json and _rough.json (it stops unless the fit's report names this
                                   folder's raw head file as its input)
  hold_opening_by_points.py        hold_opening_by_points_fitted.json: the lots and the standing hold as that json holds them
  corner_slit_by_points.py         second_builder/corner_slit_by_points_fitted.json: the faces as that json holds them
  lip_foot_by_points.py            second_builder/lip_foot_at_the_carried_hold_by_points.json: the RAW pair, the hold as that json holds it
Without --write each tool writes into /tmp/rr/pts and the folder's jsons stay; with --write the four kinds are laid over the folder's.
Printed for each: the tool's exit and how many leaves differ from the json as it stood (the sha256, checkout and says leaves apart).
It draws nothing and judges nothing; a reading of a trial pair is landed by no one.
"""
import argparse, json, os, subprocess, sys, shutil
ap = argparse.ArgumentParser()
for k in ('--fitted-film', '--fit-report-film', '--fitted-rough', '--fit-report-rough'): ap.add_argument(k, required=True)
ap.add_argument('--join-tree', default='/tmp/w/jn'); ap.add_argument('--says', default='read again on a trial pair in a private copy of the folder, landed by no one'); ap.add_argument('--write', action='store_true'); a = ap.parse_args()
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = os.path.join(H, 'second_builder'); O = '/tmp/rr/pts'; os.makedirs(O, exist_ok=True)
def leaves(x, p=''):
    if isinstance(x, dict): return {q: v for k in x for q, v in leaves(x[k], p + '/' + str(k)).items()}
    if isinstance(x, list): return {q: v for i, y in enumerate(x) for q, v in leaves(y, p + '/%d' % i).items()}
    return {p: x}
def run(name, target, cmd):
    out = os.path.join(O, os.path.basename(target)); r = subprocess.run([sys.executable, '-B'] + cmd + ['--out', out], cwd=H, capture_output=True, text=True)
    if r.returncode != 0: print(name, 'exit', r.returncode, r.stderr[-300:].replace('\n', ' ')); return False
    was, now = leaves(json.load(open(target))), leaves(json.load(open(out))); d = [k for k in sorted(set(was) | set(now)) if was.get(k) != now.get(k)]
    named = [k for k in d if any(w in k.lower() for w in ('sha256', 'checkout', 'says', 'commit', 'bytes', '/file', 'tip'))]
    print(name, 'exit 0, leaves', len(now), 'differ', len(d), 'of them sha256, checkout, says, bytes or file', len(named), 'others', len(d) - len(named))
    if a.write: shutil.copyfile(out, target)
    return True
ok = True
for t, fit, rep in (('film', a.fitted_film, a.fit_report_film), ('rough', a.fitted_rough, a.fit_report_rough)):
    ok &= run('fitted_record ' + t, os.path.join(H, 'fitted_by_the_joins_fit_%s.json' % t), [os.path.join(S, 'fitted_record.py'), '--raw', 'donnie-head.%s.glb' % t, '--fit-report', rep, '--fitted', fit, '--join-tree', a.join_tree, '--tier', t])
heads = ['--head', 'film=' + a.fitted_film, '--head', 'rough=' + a.fitted_rough]
p = os.path.join(H, 'hold_opening_by_points_fitted.json'); d = json.load(open(p)); st = d['theHoldAsTheJoinsTipLaysIt']
lots = [x for n, v in d['lots'].items() for x in ('--lot', '%s=%s,%s' % (n, v['holdsJawOpen'], v['holdsMouthUpperUp']))]
ok &= run('hold_opening_by_points', p, [os.path.join(S, 'hold_opening_by_points.py')] + heads + lots + ['--standing', '%s,%s' % (st['holdsJawOpen'], st['holdsMouthUpperUp']), '--tip', st['joinsCommit'], '--says', a.says])
p = os.path.join(S, 'corner_slit_by_points_fitted.json'); d = json.load(open(p))
faces = [x for n, v in d['faces'].items() for x in ('--face', '%s=%s' % (n, json.dumps(v)))]
ok &= run('corner_slit_by_points', p, [os.path.join(S, 'corner_slit_by_points.py')] + heads + faces + ['--says', a.says])
p = os.path.join(S, 'lip_foot_at_the_carried_hold_by_points.json'); d = json.load(open(p))
ok &= run('lip_foot_by_points', p, [os.path.join(S, 'lip_foot_by_points.py'), '--head', 'film=donnie-head.film.glb:film', '--head', 'rough=donnie-head.rough.glb:rough', '--hold', json.dumps(d['faces']['hold']), '--says', a.says])
sys.exit(0 if ok else 1)
