#!/bin/bash
# black1.sh (b5700/WORDS_1.md, pushed before this tool): the five rough draws of B5700 (1), one at a time by drawk.sh on the base tree b581e6db in the scratch
# clone /dev/shm/c79, then the read black1.py. No build. A failed draw stops the chain; no second try. The clone goes back to d3a519d4 at the end.
set -u; R=/home/user/workspace/VR-Poker; T=$R/pipeline/mouth/trials; O=/dev/shm/mi/b5700; C=/dev/shm/c79; mkdir -p $O; export TMPDIR=/dev/shm/mi/tmp; export PYTHONDONTWRITEBYTECODE=1
VT=/dev/shm/mi/vt95/VT95r/vince-head.rough.glb; CA=/dev/shm/mi/vt95/ctl/vince-head.rough.glb; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b
fin() { cd $C && git checkout -q --detach $BACK; echo "the scratch clone is back at $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"; echo "$1" > $O/black1.done; echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end ($1): root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; exit $2; }
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; fin stopped 7; }; }
echo "VT95r: sha256 $(sha256sum $VT | cut -c1-64); the carried rough: sha256 $(sha256sum $CA | cut -c1-64)"
cd $C && git checkout -q --detach b581e6db7d37679ff6d6a1959c96f95dabb93501 || { echo "STOPPED: checkout failed"; fin checkout 3; }
echo "the base tree: HEAD $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"
for job in "k1_r35b $VT 35 1280 720" "k1_c35 $CA 35 1280 720" "k1_r30 $VT 30 1280 720" "k1_r40 $VT 40 1280 720" "k1_r35x2 $VT 35 2560 1440"; do
  set -- $job; P=/dev/shm/mi/lit/$1/vince_rough_cam_laugh.png; [ -e $P ] && { echo "the still $1 is there already"; fin there 6; }
  chk "the draw $1 ($3 degrees, $4 x $5)"; bash $T/b5700/drawk.sh $1 $2 $3 $4 $5 > $O/black1.$1.out 2>&1; grep " s; " $O/black1.$1.out | cut -c1-200
  if grep -q FAILED $O/black1.$1.out || [ ! -f $P ]; then echo "STOPPED: the draw $1 failed; no second try"; tail -3 $O/black1.$1.out | cut -c1-300; fin drawfailed 5; fi
  echo "$1: $(stat -c %s $P) B, sha256 $(sha256sum $P | cut -c1-16)"
done
cd $C && git checkout -q --detach $BACK
chk "the read black1.py"; cd /dev/shm/mi && python3 $T/b5700/black1.py > $O/black1.read.out 2>&1 || { echo "STOPPED: black1.py failed"; tail -4 $O/black1.read.out | cut -c1-300; fin readfailed 4; }
fin done 0
