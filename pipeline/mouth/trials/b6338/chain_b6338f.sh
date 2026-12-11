#!/usr/bin/env bash
# chain_b6338f.sh draw (B6338 (5), read F; WORDS_b6338_5.md pushed first). ONE process: one film page, 6 cells, 12 stills, at the page's own instant (night.first,
# F1.03, frame 124) on the tip. In the scratch clone on the tip (chain_b6232.sh tip before, back after); every write in shared memory.
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; T=$W/pipeline/mouth/trials/b6338; O=/dev/shm/mi/b6338f; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; D=pipeline/mouth/sheetdraw_b6338f.mjs
export TMPDIR=/dev/shm/mi/tmp; mkdir -p $TMPDIR $O; sha() { sha256sum "$1" | cut -c1-64; }
[ "${1:-}" = draw ] || { echo "no such stage"; exit 1; }
cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O/draw ] && { echo "STOPPED: the draw has run already; ONE"; exit 6; }
[ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
r=$(df -m / | awk 'NR==2{print $4}'); rk=$(df -k / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before the ONE draw of B6338 (5), read F: root $r MB ($rk KB), /dev/shm $s MB, load $l, memory $m MB"
[ "$r" -ge 500 ] && [ "$s" -ge 900 ] && [ "$m" -ge 1500 ] && [ "$(echo "$l <= 4" | bc)" = 1 ] || { echo "STOPPED: a guard does not hold"; exit 9; }
echo "the clone: HEAD $(git rev-parse --short=8 HEAD); its own heads: rough $(sha public/assets/men/sal-head.rough.glb | cut -c1-16), film $(sha public/assets/men/sal-head.film.glb | cut -c1-16)"
mkdir -p $O/draw
GIT_NO_LAZY_FETCH=1 git ls-tree -r $TIP | awk '$4 ~ /^public\/audio\/[a-z0-9]+\/voice\/.*\.json$/ {print $3, $4}' > $O/draw/tipmap.txt; echo "the tip's voice json paths: $(wc -l < $O/draw/tipmap.txt)"
cp $T/sheetdraw_b6338f.mjs $D; t0=$(date +%s)
node $D --preset night.first --line F1.03 --frame 124 --tipmap $O/draw/tipmap.txt --rootpublic $W/public --sound /dev/shm/mi/b6320/sound --out $O/draw > $O/draw/log.txt 2>&1; e=$?
echo $e > $O/draw/exit; rm -f $D; echo "the draw: exit $e, $(( $(date +%s) - t0 )) s"; grep -v '^$' $O/draw/log.txt | grep -v WARN | cut -c1-2600
echo "files: $(ls $O/draw | wc -l), png $(ls $O/draw | grep -c '\.png$'), $(du -sm $O/draw | cut -f1) MB"; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; its heads: rough $(sha public/assets/men/sal-head.rough.glb | cut -c1-16), film $(sha public/assets/men/sal-head.film.glb | cut -c1-16)"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after the draw: root $(df -m / | awk 'NR==2{print $4}') MB ($(df -k / | awk 'NR==2{print $4}') KB), /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
