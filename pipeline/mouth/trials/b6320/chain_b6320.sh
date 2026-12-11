#!/usr/bin/env bash
# chain_b6320.sh draw (B6320 (4); WORDS_b6320.md pushed first). ONE process: three pages, 18 cells, 36 stills, at the page's own instant (night.first,
# F1.03, frame 124) on the tip. In the scratch clone on the tip (chain_b6232.sh tip before, back after); every write in shared memory; then the count
# and the sheet (python, no draw).
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; T=$W/pipeline/mouth/trials/b6320; O=/dev/shm/mi/b6320; M=/dev/shm/mi/b6255/made/sal-head.rough.glb; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; D=pipeline/mouth/sheetdraw_b6320.mjs; AP=/tmp/apcopy/F1.png
export TMPDIR=/dev/shm/mi/tmp; mkdir -p $TMPDIR $O; sha() { sha256sum "$1" | cut -c1-64; }
[ "${1:-}" = draw ] || { echo "no such stage"; exit 1; }
cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O/draw ] && { echo "STOPPED: the draw has run already; ONE"; exit 6; }
[ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
[ "$(sha $M)" = "11352250144f610e124edf80d7d467fa0c7c9a3961e04367e500fef89bc7a5b3" ] || { echo "STOPPED: the make is not 11352250"; exit 4; }
[ "$(sha $AP)" = "bb137d2b8b30864b535bd3002abfbdac223df0c54fc13c3c3a1e4eae45038dbd" ] || { echo "STOPPED: the approved copy is not bb137d2b"; exit 4; }
r=$(df -m / | awk 'NR==2{print $4}'); rk=$(df -k / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before the ONE draw of B6320 (4): root $r MB ($rk KB), /dev/shm $s MB, load $l, memory $m MB"
[ "$r" -ge 500 ] && [ "$s" -ge 900 ] && [ "$m" -ge 1500 ] && [ "$(echo "$l <= 4" | bc)" = 1 ] || { echo "STOPPED: a guard does not hold"; exit 9; }
echo "the clone: HEAD $(git rev-parse --short=8 HEAD); its own heads: rough $(sha public/assets/men/sal-head.rough.glb | cut -c1-16), film $(sha public/assets/men/sal-head.film.glb | cut -c1-16); the make $(stat -c %s $M) B, sha256 $(sha $M)"
mkdir -p $O/draw
GIT_NO_LAZY_FETCH=1 git ls-tree -r $TIP | awk '$4 ~ /^public\/audio\/[a-z0-9]+\/voice\/.*\.json$/ {print $3, $4}' > $O/draw/tipmap.txt; echo "the tip's voice json paths: $(wc -l < $O/draw/tipmap.txt)"
cp $T/sheetdraw_b6320.mjs $D; t0=$(date +%s)
node $D --make $M --preset night.first --line F1.03 --frame 124 --tipmap $O/draw/tipmap.txt --rootpublic $W/public --sound $O/sound --out $O/draw > $O/draw/log.txt 2>&1; e=$?
echo $e > $O/draw/exit; rm -f $D; echo "the draw: exit $e, $(( $(date +%s) - t0 )) s"; grep -v '^$' $O/draw/log.txt | grep -v WARN | cut -c1-2600
echo "files: $(ls $O/draw | wc -l), png $(ls $O/draw | grep -c '\.png$'), $(du -sm $O/draw | cut -f1) MB"; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; its heads: rough $(sha public/assets/men/sal-head.rough.glb | cut -c1-16), film $(sha public/assets/men/sal-head.film.glb | cut -c1-16)"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after the draw: root $(df -m / | awk 'NR==2{print $4}') MB ($(df -k / | awk 'NR==2{print $4}') KB), /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
echo "== THE COUNT AND THE SHEET (no draw)"
SHEET_TITLE="B6320 sheet: Sal's lower row at the page's own instant, the shape sal_laughLowerRow held by hand at 0, 0.5 and 1" \
SHEET_SUB="The tip 0743e0b4, preset night.first, line F1.03, frame 124 = tick 248 of the take, seed 1987.|sal_laughLowerRow held by hand at 0, 0.5 and 1 by a hook on the head mesh; every other weight is the page's own. No committed page plays this shape: the page's own weight is 0.|Eye (0, 1.25, 0.898), the draws' eye; aim: the lower row's middle, by the head's own matrix at that frame. Stills 1080 x 1080.|Counts: px where G is over R and over B by 40 or more in the painted still and not in the plain one (the whole still).|Left of each row: a copy of the approved laughing mouth (R4 F1, crop 1630,470,1900,600; 270 x 130 px shown at 1.48 times, Lanczos). It is another eye and another light.|The make 11352250 is scratch: on no branch, placed nowhere. There is no film make." \
python3 -B $T/count_sheet_b6320.py $O/draw/print.json $AP $O/draw/b6320_sheet.png $O/draw/counts.txt
