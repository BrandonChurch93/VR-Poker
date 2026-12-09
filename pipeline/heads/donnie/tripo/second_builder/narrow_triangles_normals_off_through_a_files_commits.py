#!/usr/bin/env python3
"""narrow_triangles_normals_off_through_a_files_commits.py: a PRINT, read-only: round named places at rest, the skin triangles
of a head file that are NARROW and carry a rest normal far off their own flat normal, read on EVERY commit of this checkout
that changed the file from --since on, oldest first: which commit brought them. It changes nothing, judges nothing; each old
file is read from git into a scratch folder outside the tree and removed.

    python3 -B second_builder/narrow_triangles_normals_off_through_a_files_commits.py --glb PATH/donnie-head.rough.glb
            --json PATH/donnie-head.rough.json --at right=38.0,-90.6,16.2 [--at left=..] --within 10 --since COMMIT
            --scratch /dev/shm/h [--thin-mm 1.0] [--off-deg 30] [--says ".."] --out r.json

FOR EACH commit of `git log -- GLB` from --since on (the first commit whose file is made from Brandon's Tripo file: no older
head is read) and each place: the skin triangles whose middle lies within --within mm of the place at rest; how many are
narrower than --thin-mm (width = twice the area over the longest edge); how many have a point whose NORMAL in the file stands
over --off-deg from the triangle's flat normal; how many are BOTH, and their area in mm2 in all. The skin is the first
fit.linings.trianglesThatOwnTexels triangles of the head draw as --json reads at that commit; where that key is not there or
names another sha256, all the head draw's triangles are read and the row says so. The print: one line for each commit where a
place's count of BOTH differs from the commit before. line_px_triangles_shape.py's width and angle. numpy, glbio.py.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--at', action='append', required=True); ap.add_argument('--within', type=float, default=10.0); ap.add_argument('--since', required=True); ap.add_argument('--scratch', required=True)
ap.add_argument('--thin-mm', type=float, default=1.0); ap.add_argument('--off-deg', type=float, default=30.0); ap.add_argument('--repo', default=''); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); root = a.repo or subprocess.run(['git', '-C', here, 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip()
git = lambda *c: subprocess.run(['git', '-C', root, *c], capture_output=True, text=True).stdout.strip(); gitb = lambda *c: subprocess.run(['git', '-C', root, *c], capture_output=True)
places = {s.split('=')[0]: np.array(s.split('=')[1].split(','), float) for s in a.at}; R = a.within; os.makedirs(a.scratch, exist_ok=True); tmp = os.path.join(a.scratch, 'old.narrow.glb')
def read(P, N, T, at):
    near = np.linalg.norm(P[T].mean(1) - at, axis=1) <= R; t = T[near]; c = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); ar = np.linalg.norm(c, axis=1) / 2
    ed = np.stack([np.linalg.norm(P[t[:, k]] - P[t[:, (k + 1) % 3]], axis=1) for k in range(3)], 1); w = 2 * ar / np.maximum(ed.max(1), 1e-9); f = c / np.maximum(np.linalg.norm(c, axis=1, keepdims=True), 1e-20)
    off = np.stack([np.degrees(np.arccos(np.clip((N[t[:, k]] * f).sum(1) / np.maximum(np.linalg.norm(N[t[:, k]], axis=1), 1e-20), -1, 1))) for k in range(3)], 1).max(1); both = (w < a.thin_mm) & (off > a.off_deg)
    return dict(triangles=int(near.sum()), narrow=int((w < a.thin_mm).sum()), normalOff=int((off > a.off_deg).sum()), both=int(both.sum()), bothAreaMm2=round(float(ar[both].sum()), 2))
rows = []; lines = git('log', '--reverse', '--format=%H|%cI|%s', '--', a.glb).split('\n'); first = [i for i, l in enumerate(lines) if l.startswith(a.since)]; assert len(first) == 1, '--since is not one commit of the file'
for line in lines[first[0]:]:
    c, when, subj = line.split('|', 2); row = dict(commit=c, committed=when, subject=subj[:90])
    try:
        b = gitb('show', c + ':' + a.glb).stdout; open(tmp, 'wb').write(b); row['sha256'] = hashlib.sha256(b).hexdigest()
        J, B = glbio.load(tmp); mi, pr = glbio.mesh(J, B, 'head'); P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000; N = np.asarray(glbio.acc(J, B, pr['attributes']['NORMAL']), float); I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3); n = None
        try:
            tj = json.loads(gitb('show', c + ':' + a.json).stdout); n = tj['fit']['linings']['trianglesThatOwnTexels'] if tj.get('sha256') == row['sha256'] else None
        except Exception: n = None
        row['skin'] = ('first %d triangles' % n) if n else 'all triangles'
        for name, at in places.items(): row[name] = read(P, N, I[:n] if n else I, at)
    except Exception as e: row['error'] = (type(e).__name__ + ': ' + str(e))[:160]
    rows.append(row)
if os.path.exists(tmp): os.remove(tmp)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/narrow_triangles_normals_off_through_a_files_commits.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, glb=a.glb, json=a.json, withinMm=R, thinMm=a.thin_mm, offDeg=a.off_deg, placesMm={k: v.tolist() for k, v in places.items()},
           since=a.since, commitsOfTheFileBeforeSinceNotRead=first[0], commitsRead=len(rows), commitsWithAnError=sum(1 for r in rows if 'error' in r), rows=rows, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(rep, open(a.out, 'w'), indent=1, allow_nan=False); prev = None; print('commits', len(rows), 'errors', rep['commitsWithAnError'])
for r in rows:
    if 'error' in r: continue
    now = tuple(r[k]['both'] for k in places)
    if now != prev: print(r['commit'][:9], r['committed'][5:16], r['skin'][:9], ' '.join('%s %d narrow %d off %d both %d (%s mm2)' % (k, r[k]['triangles'], r[k]['narrow'], r[k]['normalOff'], r[k]['both'], r[k]['bothAreaMm2']) for k in places), '|', r['subject'][:58])
    prev = now
