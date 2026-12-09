#!/usr/bin/env python3
"""fold_at_a_place_through_a_files_commits.py: a PRINT, read-only: how far a head file's skin is FOLDED at rest round named places,
read on EVERY commit of this checkout that changed the file, oldest first: which commit brought the folds. It changes nothing,
judges nothing; each old file is read from git into a scratch folder outside the tree and removed.

    python3 -B second_builder/fold_at_a_place_through_a_files_commits.py --glb public/assets/men/donnie-head.rough.glb
            --json pipeline/heads/donnie/tripo/donnie-head.rough.json --at right=38.0,-90.6,16.2 --at left=-38.0,-90.6,16.2
            --within 10 --since COMMIT --scratch /dev/shm/h [--repo CHECKOUT] [--says ".."] --out r.json

FOR EACH commit of `git log -- GLB` from --since on (oldest first; in --repo, else the checkout this tool lies in; --since is
the first commit whose file is made from Brandon's Tripo file: no older head is read) and each place: the skin triangles whose middle lies within --within mm of
the place at rest; the EDGES (two skin triangles sharing two places, points at one place being one, one of them within); how
many fold by more than 60, 90 and 120 deg (the angle between the two flat normals) and the greatest: the counting of
fold_at_a_place_his_and_the_heads.py. The skin is the first fit.linings.trianglesThatOwnTexels triangles of the head draw as
--json reads AT THAT COMMIT; where that file or key is not there, or names another sha256, ALL the head draw's triangles are
read and the row says skin: "all triangles". A commit whose file cannot be read gets a row with its error. The place is the same
mm at every commit (the head's frame is taken as not moved; a place that moved by some mm stays inside the radius).
The print: one line for each commit where a place's count over 90 deg differs from the commit before. numpy, glbio.py.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--at', action='append', required=True); ap.add_argument('--within', type=float, default=10.0); ap.add_argument('--scratch', required=True); ap.add_argument('--repo', default=''); ap.add_argument('--since', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); root = a.repo or subprocess.run(['git', '-C', here, 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip()
git = lambda *c: subprocess.run(['git', '-C', root, *c], capture_output=True, text=True).stdout.strip(); gitb = lambda *c: subprocess.run(['git', '-C', root, *c], capture_output=True)
places = {s.split('=')[0]: np.array(s.split('=')[1].split(','), float) for s in a.at}; R = a.within; os.makedirs(a.scratch, exist_ok=True); tmp = os.path.join(a.scratch, 'old.glb')
def folds(Pm, T, at):
    mid = Pm[T].mean(1); dist = np.linalg.norm(mid - at, axis=1); near = dist <= R; cand = np.nonzero(dist <= R + 15)[0]
    F = np.cross(Pm[T[:, 1]] - Pm[T[:, 0]], Pm[T[:, 2]] - Pm[T[:, 0]]); F = F / np.maximum(np.linalg.norm(F, axis=1, keepdims=True), 1e-20)
    used = np.unique(T[cand]); _, pl = np.unique(np.round(Pm[used], 4), axis=0, return_inverse=True); place = dict(zip(used.tolist(), pl.reshape(-1).tolist())); by = {}
    for t in cand:
        q = [place[int(v)] for v in T[t]]
        for k in range(3):
            e = tuple(sorted((q[k], q[(k + 1) % 3])))
            if e[0] != e[1]: by.setdefault(e, []).append(int(t))
    E = np.array([ts[:2] for ts in by.values() if len(ts) == 2 and (near[ts[0]] or near[ts[1]])]).reshape(-1, 2); f = np.degrees(np.arccos(np.clip((F[E[:, 0]] * F[E[:, 1]]).sum(1), -1, 1))) if len(E) else np.zeros(0)
    return dict(triangles=int(near.sum()), edges=int(len(E)), foldOver60=int((f > 60).sum()), foldOver90=int((f > 90).sum()), foldOver120=int((f > 120).sum()), greatestFoldDeg=round(float(f.max()), 1) if len(f) else None)
rows = []; lines = git('log', '--reverse', '--format=%H|%cI|%s', '--', a.glb).split('\n'); first = [i for i, l in enumerate(lines) if l.startswith(a.since)]; assert len(first) == 1, '--since is not one commit of the file'
for line in lines[first[0]:]:
    c, when, subj = line.split('|', 2); row = dict(commit=c, committed=when, subject=subj[:90])
    try:
        b = gitb('show', c + ':' + a.glb).stdout; open(tmp, 'wb').write(b); row['sha256'] = hashlib.sha256(b).hexdigest(); row['bytes'] = len(b)
        J, B = glbio.load(tmp); mi, pr = glbio.mesh(J, B, 'head'); P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000; I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3); n = None
        try:
            tj = json.loads(gitb('show', c + ':' + a.json).stdout); n = tj['fit']['linings']['trianglesThatOwnTexels'] if tj.get('sha256') == row['sha256'] else None
        except Exception: n = None
        row['skin'] = ('first %d triangles' % n) if n else 'all triangles'; row['points'] = int(len(P)); row['headTriangles'] = int(len(I))
        for name, at in places.items(): row[name] = folds(P, I[:n] if n else I, at)
    except Exception as e: row['error'] = (type(e).__name__ + ': ' + str(e))[:160]
    rows.append(row)
if os.path.exists(tmp): os.remove(tmp)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/fold_at_a_place_through_a_files_commits.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, glb=a.glb, json=a.json, withinMm=R, placesMm={k: v.tolist() for k, v in places.items()},
           since=a.since, commitsOfTheFileBeforeSinceNotRead=first[0], commitsRead=len(rows), commitsWithAnError=sum(1 for r in rows if 'error' in r), shallowCheckout=git('rev-parse', '--is-shallow-repository'), rows=rows,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(rep, open(a.out, 'w'), indent=1, allow_nan=False); prev = None; print('commits', len(rows), 'errors', rep['commitsWithAnError'])
for r in rows:
    if 'error' in r: continue
    now = tuple(r[k]['foldOver90'] for k in places)
    if now != prev: print(r['commit'][:9], r['committed'][5:16], r['skin'][:9], ' '.join('%s %d/%d/%d of %d' % (k, r[k]['foldOver60'], r[k]['foldOver90'], r[k]['foldOver120'], r[k]['edges']) for k in places), '|', r['subject'][:70])
    prev = now
