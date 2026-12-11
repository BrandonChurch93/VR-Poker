# rows.py X: no test run. From tests_all.sh X's json files: every row of the hands' own tests by name with its state, written to
# rows_X.txt (file | row | state), and the counts; rows not passed are printed by name. A file with no json (it did not start) is said.
import json, glob, os, sys
X = sys.argv[1]; D = '/tmp/wp/seam/t_%s' % X; out = []; n = {}; nofile = []
logs = sorted(glob.glob(D + '/*.log'))
for lg in logs:
    name = os.path.basename(lg)[:-4]; jf = D + '/' + name + '.json'
    if not os.path.exists(jf): nofile.append(name); continue
    j = json.load(open(jf))
    for tr in j.get('testResults', []):
        if not tr.get('assertionResults'): out.append((name, '(the file itself: %s)' % (tr.get('message') or '')[:120].replace('\n', ' '), tr.get('status')))
        for a in tr.get('assertionResults', []): out.append((name, a['fullName'], a['status']))
for f, r, s in out: n[s] = n.get(s, 0) + 1
open('/tmp/wp/seam/rows_%s.txt' % X, 'w').write(''.join('%s | %s | %s\n' % o for o in out))
print('%s: %d files, %d rows: %s; files with no json: %s' % (X, len(logs), len(out), ', '.join('%s %d' % kv for kv in sorted(n.items())), ', '.join(nofile) or 'none'))
for f, r, s in out:
    if s != 'passed': print('  NOT PASSED: %s | %s | %s' % (f, r[:200], s))
