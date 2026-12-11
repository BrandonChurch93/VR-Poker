#!/usr/bin/env bash
# chain_b6294.sh <a|b|preset> (B6294 (3)(a), (3)(b), (4); WORDS_b6294.md and WORDS_b6294_2.md pushed first). One process a stage, one stage a call.
# In the scratch clone on the tip (chain_b6232.sh tip before, back after). The make is handed by route; no file of the clone is changed: the drawer is
# copied in, run, and taken out. a: the paint's control. b: only if a showed 50 green px or more: the seat's laugh, the paint's depth test off.
# preset: the page opened with preset=night.open, no still. Every write in shared memory.
set -u; C=/dev/shm/c79; T=/home/user/workspace/VR-Poker/pipeline/mouth/trials/b6294; O=/dev/shm/mi/b6294; M=/dev/shm/mi/b6255/made/sal-head.rough.glb; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; D=pipeline/mouth/drawb6294.mjs
export TMPDIR=/dev/shm/mi/tmp; mkdir -p $TMPDIR $O; sha() { sha256sum "$1" | cut -c1-64; }
chk() { r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $r MB, /dev/shm $s MB, load $l, memory $m MB"
  [ "$r" -ge 500 ] && [ "$s" -ge 900 ] && [ "$m" -ge 1500 ] && [ "$(echo "$l <= 4" | bc)" = 1 ] || { echo "STOPPED: a guard does not hold"; exit 9; }; }
st=${1:-}; case "$st" in a|b|preset) ;; *) echo "no such stage"; exit 1;; esac
cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O/$st ] && { echo "STOPPED: stage $st has run already; ONE"; exit 6; }
[ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
[ "$(sha $M)" = "11352250144f610e124edf80d7d467fa0c7c9a3961e04367e500fef89bc7a5b3" ] || { echo "STOPPED: the make is not 11352250"; exit 4; }
if [ "$st" = b ]; then g=$(sed -n 's/^green px (the flat colour): \([0-9]*\) in the whole still.*/\1/p' $O/a/green.txt 2>/dev/null); [ -n "$g" ] && [ "$g" -ge 50 ] || { echo "STOPPED: (a) showed [${g:-no count}] green px, under 50: the paint is not shown to draw; no (b)"; exit 7; }; echo "(a) showed $g green px: (b) is open"; fi
echo "the clone: HEAD $(git rev-parse --short=8 HEAD); its own rough head $(sha public/assets/men/sal-head.rough.glb | cut -c1-16); the make $(stat -c %s $M) B, sha256 $(sha $M)"
mkdir -p $O/$st; cp $T/drawb6294.mjs $D; t0=$(date +%s)
case "$st" in
a) chk "(3)(a) the paint's control"; node $D --case control --head $M --preset hand.before-draw --out $O/a --tier rough --size 1080 --zoom 6 > $O/a/log.txt 2>&1; e=$?;;
b) chk "(3)(b) the seat's laugh, the paint's depth test off"; node $D --case depthoff --head $M --preset hand.before-draw --out $O/b --tier rough --size 1080 --zoom 6 > $O/b/log.txt 2>&1; e=$?;;
preset) chk "(4) the page opened with preset=night.open, no still"; node $D --case preset --preset night.open --out $O/preset --tier rough --size 1080 > $O/preset/log.txt 2>&1; e=$?;;
esac
echo $e > $O/$st/exit; rm -f $D; echo "stage $st: exit $e, $(( $(date +%s) - t0 )) s"; cut -c1-3000 $O/$st/log.txt | tail -40
echo "files: $(ls -la $O/$st | awk 'NR>1{print $5, $9}' | tr '\n' ';')"; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; its rough head $(sha public/assets/men/sal-head.rough.glb | cut -c1-16)"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after stage $st: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
case "$st" in
a) [ -e $O/a/sal_rough_level6_readerpose.lowerrow_flat.png ] && python3 -B $T/green_px.py $O/a/sal_rough_level6_readerpose.png $O/a/sal_rough_level6_readerpose.lowerrow_flat.png $O/a/control.mouth_3x_nearest.png 355,480,725,600 | tee $O/a/green.txt;;
b) [ -e $O/b/sal_rough_seat6_laugh.lowerrow_flat_depthoff.png ] && python3 -B $T/green_px.py $O/b/sal_rough_seat6_laugh.png $O/b/sal_rough_seat6_laugh.lowerrow_flat_depthoff.png $O/b/depthoff.mouth_3x_nearest.png 330,510,700,630 /dev/shm/mi/b6270/draw/sal_rough_seat6_laugh.png | tee $O/b/green.txt;;
esac
