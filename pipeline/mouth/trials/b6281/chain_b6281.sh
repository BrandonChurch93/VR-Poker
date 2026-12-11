#!/bin/bash
# chain_b6281.sh <lines|draw> (B6281 (2) and (3); WORDS_b6281.md pushed first, WORDS_b6281_2.md before the draw). The tip's lowstrip.py (read from the scratch clone, blob 7eeac12b) as laugh_strip.py
# line 24 calls it, on today's rough and on the make, at level and at the seat: four runs, one after the other, each with --lines. Then lines_cmp.py
# reads the four. No draw, no page, no fit; every write in shared memory. It settles which road only.
# draw: the ONE draw more, one process (drawb6281.mjs: the plain still, Sal's weights, the still with the lower row flat), in the scratch clone on the tip
# (chain_b6232.sh tip before, back after); the make handed by route, no file of the clone changed; then lines_px.py counts the px (a read).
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
draw) cd $C; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; M=$B/made/sal-head.rough.glb; D=pipeline/mouth/drawb6281.mjs; PRESET=hand.before-draw; sha() { sha256sum "$1" | cut -c1-64; }
  [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O/draw ] && { echo "STOPPED: a draw is there already; ONE draw"; exit 6; }
  [ "$(sha $M)" = "11352250144f610e124edf80d7d467fa0c7c9a3961e04367e500fef89bc7a5b3" ] || { echo "STOPPED: the make is not 11352250"; exit 4; }; [ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
  echo "the clone: HEAD $(git rev-parse --short=8 HEAD); its own rough head $(sha public/assets/men/sal-head.rough.glb | cut -c1-16) (not changed; the make is handed by route); the make $(stat -c %s $M) B, sha256 $(sha $M)"
  mkdir -p $O/draw; cp $T/drawb6281.mjs $D; chk "the ONE draw more (preset asked: $PRESET)"; t0=$(date +%s)
  node $D --head $M --preset $PRESET --out $O/draw --tier rough --size 1080 --zoom 6 > $O/draw/log.txt 2>&1; e=$?; echo $e > $O/draw/exit; rm -f $D
  echo "the draw: exit $e, $(( $(date +%s) - t0 )) s"; cut -c1-2600 $O/draw/log.txt | tail -40
  echo "files: $(ls -la $O/draw | awk 'NR>1{print $5, $9}' | tr '\n' ';')"; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; its rough head $(sha public/assets/men/sal-head.rough.glb | cut -c1-16)"
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after the draw: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
  [ -e $O/draw/sal_rough_seat6_laugh.lowerrow_flat.png ] && python3 -B $T/lines_px.py $O/draw/sal_rough_seat6_laugh.png $O/draw/sal_rough_seat6_laugh.lowerrow_flat.png $O/draw/lowerrow_flat.mouth_3x_nearest.png /dev/shm/mi/b6270/draw/sal_rough_seat6_laugh.png;;
*) echo "no such stage"; exit 1;;
esac
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end of stage $1: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
