#!/bin/bash
# chain_b6270.sh <draw> (B6270 (2); WORDS_b6270.md and WORDS_b6270_2.md pushed first). The ONE draw of the scratch make, one process, in the scratch clone
# on the tip (put there by chain_b6232.sh tip, put back by chain_b6232.sh back). The make is HANDED to the page by the drawer's route; no file of the
# clone is changed. The drawer's text is copied into the clone for the run and taken out after. Everything written is in shared memory.
# Guard: root 500 MB, /dev/shm 900 MB, memory 1,500 MB, load 4. A failed draw stops; no second draw; a lost browser: stop and mail.
set -u; R=/home/user/workspace/VR-Poker; T=$R/pipeline/mouth/trials/b6270; O=/dev/shm/mi/b6270; C=/dev/shm/c79; export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1; mkdir -p $O $TMPDIR
TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; M=/dev/shm/mi/b6255/made/sal-head.rough.glb; MS=11352250144f610e124edf80d7d467fa0c7c9a3961e04367e500fef89bc7a5b3; D=pipeline/mouth/drawb6270.mjs; PRESET=hand.before-draw
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 500 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; exit 7; }; }
sha() { sha256sum "$1" | cut -c1-64; }
case "$1" in
draw) cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O/draw ] && { echo "STOPPED: a draw is there already; ONE draw"; exit 6; }
  [ "$(sha $M)" = "$MS" ] || { echo "STOPPED: the make is not 11352250"; exit 4; }; [ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
  echo "the clone: HEAD $(git rev-parse --short=8 HEAD); its own rough head $(sha public/assets/men/sal-head.rough.glb | cut -c1-16) (not changed; the make is handed by route); the make $(stat -c %s $M) B, sha256 $(sha $M)"
  mkdir -p $O/draw; cp $T/drawb6270.mjs $D; chk "the ONE draw (preset asked: $PRESET)"; t0=$(date +%s)
  node $D --head $M --preset $PRESET --out $O/draw --tier rough --size 1080 --zoom 6 > $O/draw/log.txt 2>&1; e=$?; echo $e > $O/draw/exit; rm -f $D
  echo "the draw: exit $e, $(( $(date +%s) - t0 )) s"; cut -c1-1500 $O/draw/log.txt | tail -40
  echo "files: $(ls -la $O/draw | awk 'NR>1{print $5, $9}' | tr '\n' ';')"; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; its rough head $(sha public/assets/men/sal-head.rough.glb | cut -c1-16)";;
*) echo "no such stage"; exit 1;;
esac
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end of stage $1: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
