#!/usr/bin/env python3
"""layback.py <commit laid now> <commit to lay> [write]: finishes or does a lay of /tmp/wt231 by files, as laytree.sh does, with ONE more rule (Dec 9,
10:50 AM: laytree.sh, laying db815417 back over agent/head-vince 7a0b7d32, wrote 878 MB of pipeline/look that the tree had never held, because 7a0b7d32
does not hold those files at all and the tool writes every file that differs; the disk reached 0 MB): a file that the commit laid now does NOT hold is
written only if it is not under a folder named in SKIP_NEW. Files under linked folders are not touched. Without `write` it only prints what it would do. `writekeep` in place of `write`: the files the commit to lay does not hold are
left standing (a light lay for ONE test file that reads named files: nothing is taken away, so nothing has to be written back)."""
import os, subprocess, sys, collections
W = '/tmp/wt231'; R = '/home/user/workspace/VR-Poker'; O, C = sys.argv[1], sys.argv[2]; write = len(sys.argv) > 3 and sys.argv[3] in ('write', 'writekeep'); keep = len(sys.argv) > 3 and sys.argv[3] == 'writekeep'
SKIP_NEW = ('pipeline/look/', 'audio/voice/')   # audio/voice: 2,067 sound cuts (323 MB) taken out of the tree on Dec 9 at 10:56 AM for the disk
def tree(c):
    d = {}
    for l in subprocess.run(['git', '-C', R, 'ls-tree', '-r', '-l', c], capture_output=True, text=True).stdout.splitlines():
        meta, p = l.split('\t', 1); m = meta.split(); d[p] = (m[2], int(m[3]))
    return d
o, c = tree(O), tree(C)
links = set()
for r, ds, fs in os.walk(W):
    for d in list(ds):
        p = os.path.join(r, d)
        if os.path.islink(p) or os.path.relpath(p, W) in ('node_modules', 'out', '.git'): links.add(os.path.relpath(p, W)); ds.remove(d)
def under(p): return any(p.startswith(l + '/') for l in links)
def blob(p):
    return subprocess.run(['git', '-C', R, 'hash-object', p], capture_output=True, text=True).stdout.strip()
todo, gone, skipped = [], [], collections.Counter(); by = collections.Counter()
have = [p for p in c if not under(p) and os.path.isfile(os.path.join(W, p))]
got = dict(zip(have, subprocess.run(['git', '-C', R, 'hash-object', '--stdin-paths'], input='\n'.join(os.path.join(W, p) for p in have) + '\n', capture_output=True, text=True).stdout.split()))
for p in o:
    if p not in c and not under(p) and not keep and os.path.lexists(os.path.join(W, p)): gone.append(p)
for p, (b, n) in c.items():
    if under(p): continue
    if got.get(p) == b: continue
    if p not in got and p not in o and p.startswith(SKIP_NEW): skipped['/'.join(p.split('/')[:2])] += n; continue
    if p not in got and p in o and o[p][0] == b: continue   # the same in both commits and not on disk: the tree never held it
    todo.append(p); by['/'.join(p.split('/')[:2])] += n
print(f"to take away {len(gone)}; to write {len(todo)} files {sum(c[p][1] for p in todo)/1e6:.1f} MB: {[(k, round(v/1e6, 1)) for k, v in by.most_common(8)]}; not written (new, under {SKIP_NEW}): {[(k, round(v/1e6)) for k, v in skipped.items()]} MB")
if write and sum(c[p][1] for p in todo) > 250e6: print('STOPPED: over 250 MB to write; nothing written'); sys.exit(3)
if write:
    for p in gone: os.remove(os.path.join(W, p))
    for p in todo:
        f = os.path.join(W, p); os.makedirs(os.path.dirname(f), exist_ok=True)
        if os.path.lexists(f): os.remove(f)
        with open(f, 'wb') as fh: fh.write(subprocess.run(['git', '-C', R, 'cat-file', 'blob', c[p][0]], capture_output=True).stdout)
    open('/tmp/mi/inhand.commit', 'w').write(subprocess.run(['git', '-C', R, 'rev-parse', C], capture_output=True, text=True).stdout)
    have = [p for p in c if not under(p) and os.path.isfile(os.path.join(W, p))]
    got = dict(zip(have, subprocess.run(['git', '-C', R, 'hash-object', '--stdin-paths'], input='\n'.join(os.path.join(W, p) for p in have) + '\n', capture_output=True, text=True).stdout.split()))
    print(f"laid {C}: files on disk that the commit holds {len(have)} of {len(c)}; differing by blob {sum(1 for p in have if got[p] != c[p][0])}")
