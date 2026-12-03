#!/usr/bin/env python3
"""M91 (the manager, Dec 2, 2026, 5:46 PM MT): a step of every join's short set.
Measured on the gathered branch itself against main: every file under public/ that differs;
the sounds by row; the files of public/faces each by name. A file of public/faces that is not
named with a call of the manager's (--faces name=call, once for each) is a FAULT and the step exits 1.
Usage (in the join's folder): join_public.py --base origin/main [--head HEAD] [--faces C6.21.json="the call"]...
"""
import argparse, json, subprocess, sys, collections
ap = argparse.ArgumentParser()
ap.add_argument('--base', default='origin/main'); ap.add_argument('--head', default='HEAD')
ap.add_argument('--faces', action='append', default=[])
a = ap.parse_args()
def git(*x):
    return subprocess.run(['git', *x], capture_output=True, text=True, check=True).stdout
def show(rev, path):
    r = subprocess.run(['git', 'show', f'{rev}:{path}'], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None
base = git('rev-parse', a.base).strip(); head = git('rev-parse', a.head).strip()
rows = [l.split('\t') for l in git('diff', '--name-status', base, head, '--', 'public/').splitlines() if l.strip()]
print(f'public/ on {head[:8]} against {base[:8]}: {len(rows)} files differ.')
kinds = collections.Counter(r[0][0] for r in rows)
print('  by kind: ' + ', '.join(f'{k} {v}' for k, v in sorted(kinds.items())) + '  (A added, M changed, D gone, R renamed)')
allowed = dict(x.split('=', 1) if '=' in x else (x, '') for x in a.faces)
faults = []
# the sounds by row
mb = json.loads(show(base, 'public/audio/manifest.json') or '{}'); mh = json.loads(show(head, 'public/audio/manifest.json') or '{}')
ib = mb.get('items', {}); ih = mh.get('items', {})
file_row = {}
for m in (mb, mh):
    for iid, it in m.get('items', {}).items():
        for p in it.get('pieces', []):
            for st in m.get('sets', {}).values():
                file_row.setdefault(f"public/audio/{st['dir']}/{p['file']}.{st['ext']}", iid)
audio = [r for r in rows if r[-1].startswith('public/audio/')]
faces = [r for r in rows if r[-1].startswith('public/faces/')]
other = [r for r in rows if not r[-1].startswith('public/audio/') and not r[-1].startswith('public/faces/')]
print(f'\nSOUND, {len(audio)} files:')
by = collections.defaultdict(list)
for r in audio:
    p = r[-1]
    row = file_row.get(p) or ('(the list itself)' if p.endswith('manifest.json') else '(NO ROW OF THE LIST NAMES THIS FILE)')
    by[row].append(f'{r[0]} {p}')
for row in sorted(by):
    print(f'  row {row}:')
    for f in sorted(by[row]): print(f'    {f}')
chg = sorted(i for i in set(list(ib) + list(ih)) if ib.get(i) != ih.get(i))
print(f'  rows of public/audio/manifest.json that differ: {len(chg)}' + (': ' + ', '.join(chg) if chg else ''))
for i in chg:
    b = ib.get(i); h = ih.get(i)
    if b is None: print(f'    {i}: new row'); continue
    if h is None: print(f'    {i}: row gone'); continue
    keys = sorted(k for k in set(list(b) + list(h)) if b.get(k) != h.get(k))
    for k in keys:
        sb = json.dumps(b.get(k)); sh = json.dumps(h.get(k))
        print(f'    {i}.{k}: {sb[:160]} -> {sh[:160]}')
topb = {k: v for k, v in mb.items() if k != 'items'}; toph = {k: v for k, v in mh.items() if k != 'items'}
tk = sorted(k for k in set(list(topb) + list(toph)) if topb.get(k) != toph.get(k))
print('  the list outside its rows: ' + ('the same' if not tk else 'differs in ' + ', '.join(tk)))
print(f'\nFACES (public/faces), {len(faces)} files:')
for r in faces:
    n = r[-1].split('/')[-1]
    if n in allowed:
        print(f'  {r[0]} {r[-1]}  CALL: {allowed[n]}')
    else:
        print(f'  {r[0]} {r[-1]}  NO CALL NAMED: FAULT'); faults.append(r[-1])
for n in allowed:
    if not any(r[-1].split('/')[-1] == n for r in faces): print(f'  (named with a call and not differing: {n})')
print(f'\nEVERYTHING ELSE under public/, {len(other)} files:')
for r in other: print(f'  {r[0]} {r[-1]}')
if faults:
    print(f'\nFAULT (M91): {len(faults)} file(s) of public/faces differ with no call named. The join does not go.'); sys.exit(1)
print('\nNo fault (M91): every file of public/faces that differs is named with its call.')
