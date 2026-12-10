#!/bin/bash
# draws3.sh (b5700/WORDS_3.md, pushed before this tool): the two rough draws of B5700 (3): the carried rough ad91a0d7 at the widest speech, close (13.3
# degrees, k3_c13) and from the seat (70 degrees, k3_c70), one at a time by b5288/tongue/drawlit94c.sh on the base tree b581e6db in the scratch clone
# /dev/shm/c79. black1.sh's guard and its end. A failed draw stops the chain; no second try. The clone goes back to d3a519d4 at the end.
set -u; R=/home/user/workspace/VR-Poker; T=$R/pipeline/mouth/trials; O=/dev/shm/mi/b5700; C=/dev/shm/c79; mkdir -p $O; export TMPDIR=/dev/shm/mi/tmp; export PYTHONDONTWRITEBYTECODE=1
CA=/dev/shm/mi/vt95/ctl/vince-head.rough.glb; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b
fin() { cd $C && git checkout -q --detach $BACK; echo "the scratch clone is back at $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"; echo "$1" > $O/draws3.done; echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end ($1): root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; exit $2; }
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; fin stopped 7; }; }
echo "the carried rough: sha256 $(sha256sum $CA | cut -c1-64)"
cd $C && git checkout -q --detach b581e6db7d37679ff6d6a1959c96f95dabb93501 || { echo "STOPPED: checkout failed"; fin checkout 3; }
echo "the base tree: HEAD $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"
for job in "k3_c13 13.3" "k3_c70 70"; do
  set -- $job; P=/dev/shm/mi/lit/$1/vince_rough_cam_aaWidest.png; [ -e $P ] && { echo "the still $1 is there already"; fin there 6; }
  chk "the draw $1 (the widest speech, $2 degrees, 1280 x 720)"; bash $T/b5288/tongue/drawlit94c.sh $1 rough $CA wide $2 > $O/draws3.$1.out 2>&1; grep " s; " $O/draws3.$1.out | cut -c1-200
  if grep -q FAILED $O/draws3.$1.out || [ ! -f $P ]; then echo "STOPPED: the draw $1 failed; no second try"; tail -3 $O/draws3.$1.out | cut -c1-300; fin drawfailed 5; fi
  echo "$1: $(stat -c %s $P) B, sha256 $(sha256sum $P | cut -c1-16)"
done
fin done 0
