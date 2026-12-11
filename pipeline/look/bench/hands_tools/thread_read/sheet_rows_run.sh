#!/bin/bash
# sheet_rows_run.sh: the rows of tests/hands.cuff-stitch.test.ts (standing commit, word for word; see sheet_rows.ts) on fed pictures.
# Arguments: FILMFOLDER,ROUGHFOLDER ... (folders under /tmp/wp/thr2/tc). For each: rows run and failed, every failing line, and for
# each cuff's sheet the three rows' widths (wrist row, near twin, far twin) against the row's limits 0.019 to 0.028.
cd /tmp/wp/rf; T=/tmp/wp/thr2/tc
for pair in "$@"; do set -- $(echo $pair | tr ',' ' '); [ -f $T/$1/denim_color.png ] && [ -f $T/$2/rough_sheet_colour.png ] || { echo "$1 $2: not made"; continue; }
 SHOW=1 FED_FILM=$T/$1 FED_ROUGH=$T/$2 nice -n 19 node sheet_rows.mjs > /tmp/wp/rf/sr_one.txt 2>&1
 python3 - "$1" "$2" <<'PY'
import re,sys
L=open('/tmp/wp/rf/sr_one.txt').read().split('\n')
print('%s %s | %s'%(sys.argv[1],sys.argv[2],[l for l in L if l.startswith('rows run')][0]))
for i,l in enumerate(L):
    m=re.match(r'(PASS|FAIL)  (left|right), (film|rough): one row',l)
    if m:
        w=re.findall(r'([\d.]+)<=0\.028',L[i+1]); print('   %-5s %-5s widths %s  %s'%(m.group(2),m.group(3),' '.join(w),'over' if any(float(x)>0.028 for x in w) else 'inside'))
    elif l.startswith('FAIL'):
        print('   FAIL (another row) '+l[6:200])
PY
done
