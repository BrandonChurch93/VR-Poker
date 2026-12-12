#!/usr/bin/env python3
"""remote_tracking_names_a_fetch_made_or_moved_from_git_logs_read_only.py: a PRINT, read-only. It removes nothing, sets
nothing and runs no git command that writes.

    python3 -B second_builder/remote_tracking_names_a_fetch_made_or_moved_from_git_logs_read_only.py --git .git
            --from-epoch N --to-epoch M --out r.json

WHAT IT READS: every file under <git>/logs/refs/remotes/; of each, the lines whose time (the number after the '>') lies in
[from, to] and whose words begin with "fetch". For each such line: the name, the old hash, the new hash and the words. A name
is NEW when the old hash is all zeros, else MOVED. Also: every file under <git>/objects/pack whose mtime lies in [from, to],
with its bytes. It says nothing of what to do with them.
"""
import argparse, json, os
ap = argparse.ArgumentParser(); ap.add_argument('--git', required=True); ap.add_argument('--from-epoch', type=int, required=True)
ap.add_argument('--to-epoch', type=int, required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
root = os.path.join(a.git, 'logs', 'refs', 'remotes'); new, moved = [], []
for d, _, fs in sorted(os.walk(root)):
    for f in sorted(fs):
        p = os.path.join(d, f)
        for line in open(p, errors='replace').read().splitlines():
            head, _, words = line.partition('\t'); parts = head.split('>'); 
            if len(parts) < 2: continue
            old, newh = head.split()[0], head.split()[1]; ts = int(parts[-1].split()[0])
            if a.from_epoch <= ts <= a.to_epoch and words.startswith('fetch'):
                row = dict(name='refs/remotes/' + os.path.relpath(p, root), old=old, new=newh, time=ts, words=words)
                (new if set(old) == {'0'} else moved).append(row)
packs = []
pd = os.path.join(a.git, 'objects', 'pack')
for f in sorted(os.listdir(pd)):
    st = os.stat(os.path.join(pd, f))
    if a.from_epoch <= st.st_mtime <= a.to_epoch: packs.append(dict(file=f, bytes=st.st_size, mtime=int(st.st_mtime)))
r = dict(tool=os.path.basename(__file__), firstLine='A PRINT, read-only; it removes nothing and says nothing of what to do', git=a.git,
         fromEpoch=a.from_epoch, toEpoch=a.to_epoch, newNames=len(new), movedNames=len(moved), packFiles=packs,
         packBytes=sum(x['bytes'] for x in packs), moved=moved, new=new)
json.dump(r, open(a.out, 'w'), indent=1)
print(json.dumps(dict(newNames=len(new), movedNames=len(moved), packFiles=[(x['file'][:13] + x['file'][-5:], x['bytes']) for x in packs], packBytes=r['packBytes'])))
