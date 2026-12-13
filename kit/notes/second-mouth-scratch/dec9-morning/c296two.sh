#!/bin/bash
# SCRATCH c296two.sh <print limit> <label A> <label B> -- B7368 (5), the lead's grant: ONE start of TWO processes of my page tool, one after
# the other: A on m1 (/tmp/l99/b7348make/m1.film.glb, sha256 d7dfe83a0532), then B on the standing film (/tmp/s113/base.film.glb, sha256
# 1b847a62d9b9). Each is c296.sh (c277.sh with the head as a word), with its own checks, gates, wall of 300 s and stops.
# B runs only if A exits 0, A's answer stands, and A took 287 s or less (so the two stay within 587 s: 25 percent over my top of 470 s).
# A's names file: /tmp/l99/c293q.npmlogs.after.txt; B's: A's own list after. It deletes nothing. It names no value and calls nothing MET.
L=${1:?print limit}; A=${2:?label A}; B=${3:?label B}; D=/tmp/l99; O=$D/c296two.full.txt
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
[ ! -e $O ] || { echo "c296two.sh: used; nothing run."; exit 3; }
PITS(){ python3 -B -c "
import json,sys
j=json.load(open(sys.argv[1])); print('; '.join('%s: point %d, dark px of the piece %d, least Lum %s' % (p['side'], p['point'], p['darkPiece'], p['leastLum']) for p in j['hold']['pits']) + '; loop points %d; ms %d' % (j['hold']['loopPoints'], j['ms']))" $1 2>&1 | cut -c1-300; }
echo "c296two, the ONE start of B7368 (5), two processes one after the other. start $(CK) memory $(free -m | awk 'NR==2{print $7}') root $(df -m / | awk 'NR==2{print $4}')" > $O
T0=$(date +%s)
bash $D/c296.sh $L $A $D/c293q.npmlogs.after.txt $D/b7348make/m1.film.glb d7dfe83a0532 > $D/c296two.A.print.txt 2>&1; R1=$?; S1=$(( $(date +%s) - T0 ))
echo "A ($A, m1 d7dfe83a0532): exit $R1, $S1 s, ended $(CK); its answer $( [ -s $D/$A.second.json ] && echo there || echo 'NOT THERE' )" >> $O
[ -s $D/$A.second.json ] && echo "   A: $(PITS $D/$A.second.json)" >> $O
R2=NOT_RUN
if [ $R1 -eq 0 ] && [ -s $D/$A.second.json ] && [ $S1 -le 287 ] && [ -s $D/$A.npmlogs.after.txt ]; then
  T1=$(date +%s)
  bash $D/c296.sh $L $B $D/$A.npmlogs.after.txt /tmp/s113/base.film.glb 1b847a62d9b9 > $D/c296two.B.print.txt 2>&1; R2=$?
  echo "B ($B, the standing film 1b847a62d9b9): exit $R2, $(( $(date +%s) - T1 )) s, ended $(CK); its answer $( [ -s $D/$B.second.json ] && echo there || echo 'NOT THERE' )" >> $O
  [ -s $D/$B.second.json ] && echo "   B: $(PITS $D/$B.second.json)" >> $O
else echo "B NOT RUN (A's exit $R1, A's seconds $S1, or A's answer or list not there)." >> $O; fi
echo "THE TWO: exits $R1 $R2; $(( $(date +%s) - T0 )) s of most 587 s; end $(CK) memory $(free -m | awk 'NR==2{print $7}') root $(df -m / | awk 'NR==2{print $4}'); run tree $(git -C /tmp/wtJ rev-parse --short=8 HEAD) with $(git --no-optional-locks -C /tmp/wtJ status --short | wc -l) status lines; /tmp/lay $(ls -d /tmp/lay 2>/dev/null | wc -l); processes left $(pgrep -f 'vitest|ms-playwright/chromium|vite --port|c229.gen.mjs' | wc -l)" >> $O
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw." >> $O
echo "No test laid. No head file changed. Nothing deleted. It names no value and calls nothing MET." >> $O
n=$(wc -l < $O); head -n $L $O | cut -c1-400; echo "($(( n > L ? n - L : 0 )) lines left out of $n; limit $L; the whole print in $O)"
