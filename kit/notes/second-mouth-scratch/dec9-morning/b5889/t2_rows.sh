#!/bin/bash
# SCRATCH t2_rows.sh (B5889 (3), bar (c)): my own test files, each alone, on the tree wtJ stands at. $1 = label, then the files' short names. Counts from vitest's own json report. No browser file. One at a time.
L=$1; shift; O=/tmp/t2d/rows.$L; mkdir -p $O; rm -f $O.done; cd /tmp/wtJ; export GIT_NO_LAZY_FETCH=1
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start $L tree $(git rev-parse HEAD) stray $(git status --short | wc -l) memory $M disk $F $(TZ=America/Boise date '+%-I:%M:%S %p')" > $O.out
[ $M -ge 1500 ] && [ $F -ge 3000 ] || { echo "STOPPED under a floor" >> $O.out; echo stop > $O.done; exit 1; }
for f in "$@"; do
  s=$(date +%s); timeout 900 npx vitest run tests/$f.test.ts --project unit --reporter=json --outputFile=$O/$f.json > $O/$f.log 2>&1; e=$?
  python3 - "$O/$f.json" "$f" "$e" "$(( $(date +%s)-s ))" >> $O.out <<'PY'
import json, sys
p, f, e, s = sys.argv[1:]
try:
    d = json.load(open(p)); fails = [a['fullName'][:150] + ' :: ' + (a.get('failureMessages') or [''])[0].split('\n')[0][:220] for t in d['testResults'] for a in t['assertionResults'] if a['status'] == 'failed']
    print('  %s: passed %d, failed %d, skipped %d, of %d; file errors %d; exit %s; %s s' % (f, d['numPassedTests'], d['numFailedTests'], d['numPendingTests'] + d.get('numTodoTests', 0), d['numTotalTests'], sum(1 for t in d['testResults'] if t['status'] == 'failed' and not t['assertionResults']), e, s))
    for x in fails[:12]: print('      RED ' + x)
    for t in d['testResults']:
        if t['status'] == 'failed' and not t['assertionResults']: print('      FILE ' + (t.get('message') or '').split('\n')[0][:300])
except Exception as x: print('  %s: NO REPORT (%s); exit %s; %s s' % (f, x, e, s))
PY
done
echo "end stray $(git status --short | wc -l) memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $O.out; echo done > $O.done
