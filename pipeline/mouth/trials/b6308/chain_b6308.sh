#!/usr/bin/env bash
# chain_b6308.sh draw (B6308 (4); WORDS_b6308.md pushed first). ONE process: the page's laugh at the seat, the page's own weights, sal_laughLowerRow
# alone held at 1; three stills (plain, the paint with the depth test on, the paint with it off). In the scratch clone on the tip (chain_b6232.sh tip
# before, back after); the make by route; no file of the clone changed. Then two reads by green_px2.py. Every write in shared memory.
set -u; C=/dev/shm/c79; T=/home/user/workspace/VR-Poker/pipeline/mouth/trials/b6308; O=/dev/shm/mi/b6308; M=/dev/shm/mi/b6255/made/sal-head.rough.glb; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; D=pipeline/mouth/drawb6308.mjs; REF=/dev/shm/mi/b6281/draw/sal_rough_seat6_laugh.png
export TMPDIR=/dev/shm/mi/tmp; mkdir -p $TMPDIR $O; sha() { sha256sum "$1" | cut -c1-64; }
[ "${1:-}" = draw ] || { echo "no such stage"; exit 1; }
cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O/draw ] && { echo "STOPPED: the draw has run already; ONE"; exit 6; }
[ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
[ "$(sha $M)" = "11352250144f610e124edf80d7d467fa0c7c9a3961e04367e500fef89bc7a5b3" ] || { echo "STOPPED: the make is not 11352250"; exit 4; }
[ "$(sha $REF)" = "ddee4741992f71d0d2a7a6383a6ec5a390075ec73b8d103eedafb39af1896b8f" ] || { echo "STOPPED: the plain still of 8:43 AM is not ddee4741"; exit 4; }
r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before the ONE draw of B6308 (4): root $r MB, /dev/shm $s MB, load $l, memory $m MB"
[ "$r" -ge 500 ] && [ "$s" -ge 900 ] && [ "$m" -ge 1500 ] && [ "$(echo "$l <= 4" | bc)" = 1 ] || { echo "STOPPED: a guard does not hold"; exit 9; }
echo "the clone: HEAD $(git rev-parse --short=8 HEAD); its own rough head $(sha public/assets/men/sal-head.rough.glb | cut -c1-16); the make $(stat -c %s $M) B, sha256 $(sha $M)"
mkdir -p $O/draw; cp $T/drawb6308.mjs $D; t0=$(date +%s)
node $D --case row1 --head $M --preset hand.before-draw --out $O/draw --tier rough --size 1080 --zoom 6 > $O/draw/log.txt 2>&1; e=$?
echo $e > $O/draw/exit; rm -f $D; echo "the draw: exit $e, $(( $(date +%s) - t0 )) s"; grep -v '^$' $O/draw/log.txt | grep -v WARN | cut -c1-2400
echo "files: $(ls -la $O/draw | awk 'NR>1{print $5, $9}' | tr '\n' ';')"; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; its rough head $(sha public/assets/men/sal-head.rough.glb | cut -c1-16)"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after the draw: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
N=$O/draw/sal_rough_seat6_laugh_lowerrow1
if [ -e $N.lowerrow_flat.png ]; then echo "== THE PAINT WITH THE DEPTH TEST ON (what of the row is seen)"; python3 -B $T/green_px2.py $N.png $N.lowerrow_flat.png $O/draw/depthon.mouth_3x_nearest.png 330,510,700,630 $REF $O/draw/depthon.columns.txt | tee $O/draw/green.depthon.txt; fi
if [ -e $N.lowerrow_flat_depthoff.png ]; then echo "== THE PAINT WITH THE DEPTH TEST OFF (where the row lies)"; python3 -B $T/green_px2.py $N.png $N.lowerrow_flat_depthoff.png $O/draw/depthoff.mouth_3x_nearest.png 330,510,700,630 $REF $O/draw/depthoff.columns.txt | tee $O/draw/green.depthoff.txt; fi
