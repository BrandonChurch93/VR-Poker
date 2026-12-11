#!/usr/bin/env python3
# rows_of_a_copy_beside_the_standing_folders_by_whole_names_and_by_kind.py (second builder; B6299 (4); a reader, it judges nothing)
#
#   python3 -B rows_of_a_copy_beside_the_standing_folders_by_whole_names_and_by_kind.py --there STANDING.rows.json --now COPY.rows.json
#       --says WORDS --out OUT.json
#
# Two reports of suite_rows.py: the standing folder's (THERE) and a private copy's (NOW). Each row of shapes.test.mjs is in one of
# three states in each report: passed; red by value; unread (red for no reading of this file). This tool lays the two reports
# side by side BY THE ROWS' WHOLE NAMES and counts the nine cells (state there x state now), then the same by KIND of row.
# WHY whole names: the line that job 1218's and job 1268's files print cuts each name at 200 characters before it compares,
# and rows whose names part only after character 200 then count as one; its counts "by value now, not by value there" are
# counts of cut names. Both are printed here so that they can be told apart.
# A name that holds the folder's path is compared with the path taken out (the copy lies at another path than the folder).
# KIND of a row: its name up to the first word "rough" or "film" that stands alone after a space (the tier's word), with a
# trailing comma or colon dropped; a name with no such word is its own kind. TIER: rough, film, both, neither, by those words.
# It writes valid JSON and prints a short table. It changes no file but OUT.
import argparse, collections, json, re, subprocess, os, hashlib
ap = argparse.ArgumentParser(); ap.add_argument('--there', required=True); ap.add_argument('--now', required=True)
ap.add_argument('--says', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
nm = lambda x: x if isinstance(x, str) else x.get('name', str(x))
def clean(n, d):
    for p in sorted(set([d.get('folderRead') or '', 'pipeline/heads/donnie/tripo']) | set(re.findall(r'/dev/shm/x/fold\.[A-Za-z0-9]+', n)), key=len, reverse=True):
        if p: n = n.replace(p + '/', 'FOLDER/')
    return n
def states(d):
    s = {}
    for k, lab in (('passedRows', 'passed'), ('failedByValue', 'red by value'), ('failedWithNoReadingOfThisFile', 'unread')):
        for x in d[k]:
            n = clean(nm(x), d)
            if n in s: raise SystemExit('a name stands twice: ' + n[:120])
            s[n] = lab
    return s
T = json.load(open(a.there)); N = json.load(open(a.now)); st, sn = states(T), states(N)
def kind(n):
    m = re.search(r' (rough|film)\b', n); return (n[:m.start()] if m else n).rstrip(',: ')
def tier(n):
    r, f = bool(re.search(r'\brough\b', n)), bool(re.search(r'\bfilm\b', n)); return 'both' if r and f else 'rough' if r else 'film' if f else 'neither'
names = sorted(set(st) | set(sn)); ST = ('passed', 'red by value', 'unread', 'no such name')
cells = collections.Counter((st.get(n, 'no such name'), sn.get(n, 'no such name')) for n in names)
byKind = collections.defaultdict(collections.Counter); byTier = collections.defaultdict(collections.Counter)
for n in names:
    c = st.get(n, 'no such name') + ' there -> ' + sn.get(n, 'no such name') + ' now'; byKind[kind(n)][c] += 1; byTier[tier(n)][c] += 1
cut = lambda d, k: set(nm(x)[:200] for x in d[k])
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
git = lambda *c: subprocess.run(('git',) + c, capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
out = {'tool': os.path.basename(__file__), 'says': a.says, 'judges': 'nothing; a count of names',
       'checkout': {'commit': git('rev-parse', 'HEAD'), 'filesDiffering': len(git('status', '--short').splitlines())},
       'there': {'file': a.there, 'sha256': sha(a.there), 'rows': T['rows'], 'rough': T.get('rough'), 'film': T.get('film')},
       'now': {'file': a.now, 'sha256': sha(a.now), 'rows': N['rows'], 'rough': N.get('rough'), 'film': N.get('film')},
       'byWholeNames': {'names': len(names), 'cells': {x + ' there -> ' + y + ' now': cells[(x, y)] for x in ST for y in ST if cells[(x, y)]},
                        'redByValueNowAndNotRedByValueThere': sorted(n for n in names if sn.get(n) == 'red by value' and st.get(n) != 'red by value'),
                        'redByValueThereAndPassedNow': sorted(n for n in names if st.get(n) == 'red by value' and sn.get(n) == 'passed'),
                        'passedThereAndRedByValueNow': sorted(n for n in names if st.get(n) == 'passed' and sn.get(n) == 'red by value')},
       'byNamesCutAt200AsTheJobsLinePrints': {'redByValueThere': len(cut(T, 'failedByValue')), 'redByValueNow': len(cut(N, 'failedByValue')),
                                               'byValueNowNotThere': len(cut(N, 'failedByValue') - cut(T, 'failedByValue')),
                                               'byValueThereNotNow': len(cut(T, 'failedByValue') - cut(N, 'failedByValue'))},
       'byTier': {k: dict(v) for k, v in sorted(byTier.items())}, 'byKind': {k: dict(v) for k, v in sorted(byKind.items())}}
json.dump(out, open(a.out, 'w'), indent=1); json.load(open(a.out))
w = out['byWholeNames']; print('rows there', T['rows'], 'now', N['rows'], '; names', len(names))
for k, v in w['cells'].items(): print('  ', k, ':', v)
print('  red by value now and not red by value there (whole names):', len(w['redByValueNowAndNotRedByValueThere']), '; red by value there and passed now:', len(w['redByValueThereAndPassedNow']), '; passed there and red by value now:', len(w['passedThereAndRedByValueNow']))
print('  by names cut at 200:', json.dumps(out['byNamesCutAt200AsTheJobsLinePrints']))
for k, v in out['byTier'].items(): print('  tier', k, ':', json.dumps(v))
kk = collections.Counter(); 
for k, v in out['byKind'].items():
    for c, n in v.items():
        if c.startswith('red by value there'): kk[c] += 1
print('  kinds with a row red by value there, by what they are now:', json.dumps(dict(kk)), '; kinds in all', len(out['byKind']))
