#!/usr/bin/env python3
# kinds_a_chain_read_between_two_reads_by_kind.py (second builder; B6313 (2); a reader, it judges nothing)
#
#   python3 -B kinds_a_chain_read_between_two_reads_by_kind.py --before A.json --after B.json --says WORDS --out OUT.json
#
# A and B are two records of rows_of_a_copy_beside_the_standing_folders_by_whole_names_and_by_kind.py, of one private copy
# before and after one chain. For each KIND of row (as that tool cuts it) it prints the cells (state on the standing folder
# -> state now) whose count differs between A and B, and sums, over the kinds, how many rows left "-> unread now" and into
# which cell they came. It names what a chain READ; it calls nothing MET and takes nothing off a list.
# It writes valid JSON and prints a short table. It changes no file but OUT.
import argparse, collections, hashlib, json
ap = argparse.ArgumentParser(); ap.add_argument('--before', required=True); ap.add_argument('--after', required=True)
ap.add_argument('--says', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
A = json.load(open(a.before)); B = json.load(open(a.after)); ka = A['byKind']; kb = B['byKind']
kinds = []; total = collections.Counter()
for k in sorted(set(ka) | set(kb)):
    ca = ka.get(k, {}); cb = kb.get(k, {}); d = {c: cb.get(c, 0) - ca.get(c, 0) for c in sorted(set(ca) | set(cb)) if cb.get(c, 0) != ca.get(c, 0)}
    if d:
        kinds.append({'kind': k, 'cellsNowLessBefore': d, 'cellsAfter': cb}); total.update(d)
cells = lambda R: R['byWholeNames']['cells']
out = {'tool': 'kinds_a_chain_read_between_two_reads_by_kind.py', 'says': a.says, 'judges': 'nothing; a subtraction of two counts of names',
       'before': {'file': a.before, 'sha256': sha(a.before), 'cells': cells(A)}, 'after': {'file': a.after, 'sha256': sha(a.after), 'cells': cells(B)},
       'kindsWhoseCellsDiffer': len(kinds), 'cellsNowLessBeforeOverAllKinds': {c: total[c] for c in sorted(total) if total[c]},
       'redByValueNowAndNotRedByValueThereAfter': B['byWholeNames']['redByValueNowAndNotRedByValueThere'],
       'redByValueThereAndPassedNowAfter': B['byWholeNames']['redByValueThereAndPassedNow'],
       'passedThereAndRedByValueNowAfter': B['byWholeNames']['passedThereAndRedByValueNow'], 'kinds': kinds}
json.dump(out, open(a.out, 'w'), indent=1); json.load(open(a.out))
print('cells after:', json.dumps(cells(B))); print('over all kinds, now less before:', json.dumps(out['cellsNowLessBeforeOverAllKinds']))
print('new by value', len(out['redByValueNowAndNotRedByValueThereAfter']), '; red there and passed now', len(out['redByValueThereAndPassedNowAfter']), '; passed there and red now', len(out['passedThereAndRedByValueNowAfter']))
for q in kinds: print(' ', json.dumps(q['cellsNowLessBefore']), '|', q['kind'][:150])
