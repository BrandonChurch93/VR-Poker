#!/bin/bash
# chain_b6281.sh <lines> (B6281 (2); WORDS_b6281.md pushed first). The tip's lowstrip.py (read from the scratch clone, blob 7eeac12b) as laugh_strip.py
# line 24 calls it, on today's rough and on the make, at level and at the seat: four runs, one after the other, each with --lines. Then lines_cmp.py
# reads the four. No draw, no page, no fit; every write in shared memory. It settles which road only.
set -u; R=/home/user/workspace/VR-Poker; T=$R/pipeline/mouth/trials/b6281; O=/dev/shm/mi/b6281; C=/dev/shm/c79; B=/dev/shm/mi/b6255; export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1 PYTHONDONTWRITEBYTECODE=1; mkdir -p $O $TMPDIR
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 500 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; exit 7; }; }
case "$1" in
lines) [ -e $O/lines.today.0.txt ] && { echo "STOPPED: the print is there already; ONE print"; exit 6; }
  echo "lowstrip.py: git blob $(git -C $C hash-object pipeline/mouth/lowstrip.py | cut -c1-8) (the tip's 7eeac12b); today $(sha256sum $B/today/sal-head.rough.glb | cut -c1-8), the make $(sha256sum $B/made/sal-head.rough.glb | cut -c1-8)"
  W=$(python3 -B -c "import json; w = json.load(open('$B/laughstrip.made.json'))['tiers']['rough']['weights']; print(','.join(f'{k}={v}' for k, v in w.items()))") || exit 3
  W0=$(python3 -B -c "import json; w = json.load(open('$B/laughstrip.today.json'))['tiers']['rough']['weights']; print(','.join(f'{k}={v}' for k, v in w.items()))") || exit 3
  [ "$W" = "$W0" ] || { echo "STOPPED: the two records' weights are not the same"; exit 4; }; echo "the pose (the record's own weights, the same for both): $W"
  for k in today made; do for e in 0 0.44; do chk "lowstrip.py on the $k rough, $e degrees"
    python3 -B $C/pipeline/mouth/lowstrip.py $B/$k/sal-head.rough.glb "$W" --step 0.25 --to 0.25 --elev $e --lines $O/lines.$k.$e.txt > $O/lowstrip.$k.$e.txt 2>&1 || { echo "STOPPED: lowstrip.py failed on $k $e"; tail -3 $O/lowstrip.$k.$e.txt | cut -c1-300; exit 5; }
    echo "   $k $e: $(grep -h "skin's triangles taken" $O/lowstrip.$k.$e.txt | cut -c1-200); $(grep -h 'the upper row seen across' $O/lowstrip.$k.$e.txt | cut -c1-120); lines file $(wc -l < $O/lines.$k.$e.txt) lines"; done; done
  python3 -B $T/lines_cmp.py $O;;
*) echo "no such stage"; exit 1;;
esac
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end of stage $1: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
