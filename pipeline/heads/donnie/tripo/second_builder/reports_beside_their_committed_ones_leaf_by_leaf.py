#!/usr/bin/env python3
"""reports_beside_their_committed_ones_leaf_by_leaf.py OLD_DIR NEW_DIR OUT.json NAME [NAME ...]  (second builder, Dec 10)
A reader of reports, no build. For each NAME (a json or a txt report) it sets NEW_DIR/NAME beside OLD_DIR/NAME. A json is
walked leaf by leaf; leaves whose key path holds 'checkout', 'root', 'log' or 'at' as a whole key are counted apart as the
words of the draw; every other leaf that differs is counted and the first 6 are written with both values. A txt is set
line by line. It writes valid JSON and prints one line a report."""
import json, os, sys
APART = {'checkout', 'root', 'log', 'at', 'when', 'clock'}
def leaves(v, path=()):
    if isinstance(v, dict):
        for k in sorted(v): yield from leaves(v[k], path + (str(k),))
    elif isinstance(v, list):
        for i, x in enumerate(v): yield from leaves(x, path + (str(i),))
    else: yield path, v
def main():
    old, new, outp = sys.argv[1:4]; rows = []
    for n in sys.argv[4:]:
        po, pn = os.path.join(old, n), os.path.join(new, n)
        if not (os.path.isfile(po) and os.path.isfile(pn)):
            rows.append(dict(report=n, notRead=True, oldThere=os.path.isfile(po), newThere=os.path.isfile(pn))); print('  ', n, 'NOT READ: old there', os.path.isfile(po), '; new there', os.path.isfile(pn)); continue
        if n.endswith('.json'):
            a = dict(leaves(json.load(open(po)))); b = dict(leaves(json.load(open(pn))))
            keys = sorted(set(a) | set(b)); apart = [k for k in keys if APART & set(k)]; rest = [k for k in keys if not (APART & set(k))]
            diff = [k for k in rest if a.get(k, '<none>') != b.get(k, '<none>')]; dap = [k for k in apart if a.get(k, '<none>') != b.get(k, '<none>')]
            row = dict(report=n, leaves=len(rest), leavesThatDiffer=len(diff), wordsOfTheDrawThatDiffer=len(dap),
                       first=[dict(path='/'.join(k), old=a.get(k, '<none>'), new=b.get(k, '<none>')) for k in diff[:6]],
                       wordsOfTheDraw=[dict(path='/'.join(k), old=a.get(k, '<none>'), new=b.get(k, '<none>')) for k in dap[:4]])
            print('  ', n, 'leaves', len(rest), '; that differ', len(diff), '; words of the draw that differ', len(dap))
            for d in row['first']: print('      ', d['path'][:90], ':', str(d['old'])[:40], '->', str(d['new'])[:40])
        else:
            a = open(po).read().splitlines(); b = open(pn).read().splitlines()
            diff = [i for i in range(max(len(a), len(b))) if (a[i] if i < len(a) else None) != (b[i] if i < len(b) else None)]
            row = dict(report=n, lines=[len(a), len(b)], linesThatDiffer=len(diff), first=[dict(line=i + 1, old=a[i] if i < len(a) else None, new=b[i] if i < len(b) else None) for i in diff[:6]])
            print('  ', n, 'lines', len(a), len(b), '; that differ', len(diff))
            for d in row['first']: print('      line', d['line'], ':', str(d['old'])[:70], '->', str(d['new'])[:70])
        rows.append(row)
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/reports_beside_their_committed_ones_leaf_by_leaf.py', old=old, new=new, rows=rows), open(outp, 'w'), indent=1)
main()
