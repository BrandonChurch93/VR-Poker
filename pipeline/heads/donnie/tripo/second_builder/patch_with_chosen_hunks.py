#!/usr/bin/env python3
"""Second builder, B5926 (2). From a git patch, write a patch that keeps, for ONE named file, only the chosen hunks
(numbered from 1 in the patch's order) and, for every other file of the patch, either all hunks (--others keep) or none
(--others drop). A read's tool: the patch it writes is laid on a scratch tree only. Prints valid JSON of what it kept."""
import argparse, json, re
ap = argparse.ArgumentParser()
ap.add_argument('--patch', required=True); ap.add_argument('--file', required=True)
ap.add_argument('--hunks', required=True, help='e.g. 1,3'); ap.add_argument('--others', choices=('keep', 'drop'), default='keep')
ap.add_argument('--out', required=True)
a = ap.parse_args()
want = {int(x) for x in a.hunks.split(',') if x}
files, cur = [], None
for line in open(a.patch).read().split('\n'):
    if line.startswith('diff --git '):
        cur = {'head': [line], 'hunks': [], 'path': line.split(' b/')[-1]}; files.append(cur)
    elif cur is None:
        continue
    elif line.startswith('@@'):
        cur['hunks'].append([line])
    elif cur['hunks']:
        cur['hunks'][-1].append(line)
    else:
        cur['head'].append(line)
out, kept = [], {}
for f in files:
    if f['path'] == a.file:
        hs = [h for i, h in enumerate(f['hunks'], 1) if i in want]
    else:
        hs = f['hunks'] if a.others == 'keep' else []
    if not hs:
        continue
    kept[f['path']] = [h[0] for h in hs]
    out += f['head']
    for h in hs:
        while h and h[-1] == '':
            h = h[:-1]
        out += h
open(a.out, 'w').write('\n'.join(out) + '\n')
print(json.dumps({'patch': a.patch, 'file': a.file, 'hunksOfThatFileInThePatch': len([f for f in files if f['path'] == a.file][0]['hunks']) if any(f['path'] == a.file for f in files) else 0, 'kept': kept, 'out': a.out}, indent=1))
