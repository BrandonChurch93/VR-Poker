#!/usr/bin/env python3
"""unread_rows_by_the_chain_that_reads_them.py --rows ROWS.json --ladder STEP=ROWS.json [--ladder ...] --standing ROWS.json
   --says WORDS --out JSON
A read by files alone, no draw: the rows of a suite_rows.py file that are red with no reading of the head file (unread), grouped
by their cause, where the cause is taken from a LADDER: the suite_rows.py files of another trial pair (h1b) after each of its
chains, in the order they ran. For each unread row: the first step of the ladder after which that row had a reading there (it
passed or was red by value); "no step" if it was unread at every step. So a group says: these rows wait on the readings that
this chain writes. Beside each group: how many of its rows pass on the standing pair, how many name the film and the rough
head in the row's own name, and what the rows say now, counted with sha256 and numbers struck out. It judges nothing."""
import json, sys, re, argparse, collections, os, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--rows', required=True); ap.add_argument('--ladder', action='append', required=True)
ap.add_argument('--standing', required=True); ap.add_argument('--says', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
R = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(('git', '-C', R) + c, capture_output=True, text=True).stdout.strip()
nm = lambda x: x['name'] if isinstance(x, dict) else x
def sets(p):
    d = json.load(open(p)); return d, collections.Counter(nm(x) for x in d['passedRows']), collections.Counter(nm(x) for x in d['failedByValue']), collections.Counter(nm(x) for x in d['failedWithNoReadingOfThisFile'])
d, dp, dv, dn = sets(a.rows); z, zp, zv, zn = sets(a.standing); lad = []
for l in a.ladder:
    k, p = l.split('=', 1); _, p_, v_, n_ = sets(p); lad.append((k, os.path.basename(p), p_ + v_))
strike = lambda s: re.sub(r'\d+(\.\d+)?', 'N', re.sub(r'\b[0-9a-f]{8,64}\b', 'SHA', re.sub(r'/dev/shm/x/fold\.[a-z0-9]+/', '', s)))[:110]
groups = collections.OrderedDict((k, []) for k, _, _ in lad); groups['no step of the ladder'] = []
for x in d['failedWithNoReadingOfThisFile']:
    n = nm(x); g = next((k for k, _, read in lad if read[n] > 0), 'no step of the ladder'); groups[g].append(x)
out = {'tool': 'unread_rows_by_the_chain_that_reads_them.py', 'says': a.says, 'checkout': {'commit': git('rev-parse', 'HEAD'), 'filesThatDifferFromTheCommit': len([l for l in git('status', '--porcelain').splitlines() if l.strip()])},
       'rowsFile': os.path.basename(a.rows), 'rows': d['rows'], 'red': d['failed'], 'redWithAReading': len(d['failedByValue']), 'unread': len(d['failedWithNoReadingOfThisFile']),
       'ladder': [{'step': k, 'file': f} for k, f, _ in lad], 'standing': os.path.basename(a.standing), 'groups': []}
for g, xs in groups.items():
    names = [nm(x) for x in xs]; tier = lambda w: sum(1 for n in names if re.search(r'\b%s\b' % w, n))
    out['groups'].append({'firstReadOnTheLadderAfter': g, 'rows': len(xs), 'passOnTheStandingPair': sum(1 for n in names if zp[n] > 0), 'redByValueOnTheStandingPair': sum(1 for n in names if zv[n] > 0),
                          'unreadOnTheStandingPair': sum(1 for n in names if zn[n] > 0), 'namingFilm': tier('film'), 'namingRough': tier('rough'),
                          'byTheRowsFirstWords': collections.Counter(n.split(':')[0][:90] for n in names).most_common(), 'whatTheySayNowStruck': collections.Counter(strike(x['says']) for x in xs).most_common(), 'names': names})
    print('%-34s rows %3d  pass on standing %3d  red by value on standing %3d  naming film %3d rough %3d' % (g, len(xs), out['groups'][-1]['passOnTheStandingPair'], out['groups'][-1]['redByValueOnTheStandingPair'], tier('film'), tier('rough')))
print('unread', out['unread'], 'of red', out['red'], 'of rows', out['rows'], '; groups sum', sum(x['rows'] for x in out['groups']))
json.dump(out, open(a.out, 'w'), indent=1)
