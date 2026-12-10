#!/bin/bash
# SCRATCH t2_row1.sh (B5929 (3)(b)): ONE unit file, or one row of it by -t, alone, on the tree wtJ stands at. $1 label, $2 file's short name, $3 row pattern or "".
# My wrapper's wall cap 1,200 s (B4804); no test's own limit is touched. Floors: memory 1,500 MB, disk 2,000 MB (B5929 (3)(b)). No browser file.
L=$1; f=$2; P=$3; O=/tmp/t2d/rows.$L; mkdir -p $O; rm -f $O.done; cd /tmp/wtJ; export GIT_NO_LAZY_FETCH=1
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start $L tree $(git rev-parse HEAD) stray $(git status --short | wc -l) memory $M disk $F $(TZ=America/Boise date '+%-I:%M:%S %p') file $f row [$P]" > $O.out
[ $M -ge 1500 ] && [ $F -ge 2000 ] || { echo "STOPPED under a floor" >> $O.out; echo stop > $O.done; exit 1; }
s=$(date +%s)
if [ -n "$P" ]; then timeout 1200 npx vitest run tests/$f.test.ts --project unit -t "$P" --reporter=json --outputFile=$O/$f.json > $O/$f.log 2>&1; e=$?
else timeout 1200 npx vitest run tests/$f.test.ts --project unit --reporter=json --outputFile=$O/$f.json > $O/$f.log 2>&1; e=$?; fi
python3 - "$O/$f.json" "$f" "$e" "$(( $(date +%s)-s ))" >> $O.out <<'PY'
import json, sys
p, f, e, s = sys.argv[1:]
try:
    d = json.load(open(p)); A = [a for t in d['testResults'] for a in t['assertionResults']]
    print('  %s: passed %d, failed %d, skipped %d, of %d; file errors %d; exit %s; %s s' % (f, d['numPassedTests'], d['numFailedTests'], d['numPendingTests'] + d.get('numTodoTests', 0), d['numTotalTests'], sum(1 for t in d['testResults'] if t['status'] == 'failed' and not t['assertionResults']), e, s))
    for a in A:
        if a['status'] != 'pending' and a['status'] != 'skipped': print('      %s %s s :: %s' % (a['status'].upper(), round((a.get('duration') or 0) / 1000), a['fullName'][-170:]))
        if a['status'] == 'failed': print('         RED ' + (a.get('failureMessages') or [''])[0].split('\n')[0][:260])
    for t in d['testResults']:
        if t['status'] == 'failed' and not t['assertionResults']: print('      FILE ' + (t.get('message') or '').split('\n')[0][:300])
except Exception as x: print('  %s: NO REPORT (%s); exit %s; %s s' % (f, x, e, s))
PY
echo "end stray $(git status --short | wc -l) memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $O.out; echo done > $O.done
