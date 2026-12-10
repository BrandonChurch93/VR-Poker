#!/usr/bin/env python3
"""readings_leaves_that_differ_between_two_folders.py --a NAME=DIR --b NAME=DIR --says WORDS --out JSON [--keep N]
A read by files alone: every .json that lies in both folders (DIR and DIR/second_builder, by the file's name), leaf by leaf.
A leaf is NAMED if its OWN key (the last key of its path that is not a list's index) holds one of: sha256, checkout, says,
commit, bytes, file, tip, record, still, glb, tool, how, when, time, date, path, dir, or if any key of its path holds checkout
or record (it tells which file was read, not what was read); every other leaf is a VALUE. For each file whose VALUE
leaves differ: how many, and the first N (--keep, 12 by default) with both values and, for numbers, b less a. A suite row that
is red by its record ("expected N to be +0") says no value; this read says the values under it. It judges nothing."""
import json, sys, os, argparse, hashlib, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--says', required=True)
ap.add_argument('--out', required=True); ap.add_argument('--keep', type=int, default=12); a = ap.parse_args()
R = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(('git', '-C', R) + c, capture_output=True, text=True).stdout.strip()
NAMED = ('sha256', 'checkout', 'says', 'commit', 'bytes', 'file', 'tip', 'record', 'still', 'glb', 'tool', 'how', 'when', 'time', 'date', 'path', 'dir')
def named(k):
    keys = [x for x in k.lower().split('/') if x and not x.isdigit()]; own = keys[-1] if keys else ''
    return any(w in own for w in NAMED) or any('checkout' in x or 'record' in x for x in keys)
def leaves(o, p=''):
    if isinstance(o, dict):
        for k, v in o.items(): yield from leaves(v, p + '/' + str(k))
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from leaves(v, p + '/' + str(i))
    else: yield p, o
an, ad = a.a.split('=', 1); bn, bd = a.b.split('=', 1); files = []; same = 0; unreadable = []; onlyNamed = 0
names = sorted(f for sub in ('', 'second_builder') for f in (os.path.join(sub, x) for x in os.listdir(os.path.join(bd, sub))) if f.endswith('.json') and os.path.isfile(os.path.join(ad, f)))
for f in names:
    pa, pb = os.path.join(ad, f), os.path.join(bd, f)
    if hashlib.sha256(open(pa, 'rb').read()).digest() == hashlib.sha256(open(pb, 'rb').read()).digest(): same += 1; continue
    try: la, lb = dict(leaves(json.load(open(pa)))), dict(leaves(json.load(open(pb))))
    except Exception as e: unreadable.append(f); continue
    d = [k for k in sorted(set(la) | set(lb)) if la.get(k, '(none)') != lb.get(k, '(none)')]
    val = [k for k in d if not named(k)]
    if not val: onlyNamed += 1; continue
    num = [(k, la[k], lb[k]) for k in val if k in la and k in lb and isinstance(la[k], (int, float)) and isinstance(lb[k], (int, float)) and not isinstance(la[k], bool)]
    files.append({'file': f, 'leaves': len(lb), 'leavesThatDiffer': len(d), 'valueLeavesThatDiffer': len(val), 'ofThemNumbersInBoth': len(num), 'greatestAbsChange': max([abs(y - x) for _, x, y in num], default=None),
                  'first': [{'leaf': k, an: la.get(k, '(none)'), bn: lb.get(k, '(none)'), **({'bLessA': round(lb[k] - la[k], 6)} if (k, la.get(k), lb.get(k)) in num else {})} for k in val[:a.keep]]})
out = {'tool': 'readings_leaves_that_differ_between_two_folders.py', 'says': a.says, 'checkout': {'commit': git('rev-parse', 'HEAD'), 'filesThatDifferFromTheCommit': len([l for l in git('status', '--porcelain').splitlines() if l.strip()])},
       'a': {an: ad}, 'b': {bn: bd}, 'jsonFilesInBoth': len(names), 'sameBytes': same, 'differingInNamedLeavesAlone': onlyNamed, 'notReadableAsJson': unreadable, 'withValueLeavesThatDiffer': len(files), 'files': files}
json.dump(out, open(a.out, 'w'), indent=1)
print('json files in both', len(names), '; same bytes', same, '; named leaves alone', onlyNamed, '; with value leaves that differ', len(files), '; not readable', len(unreadable))
for x in sorted(files, key=lambda x: -x['valueLeavesThatDiffer']): print('%5d of %6d  %s' % (x['valueLeavesThatDiffer'], x['leaves'], x['file'][:110]))
