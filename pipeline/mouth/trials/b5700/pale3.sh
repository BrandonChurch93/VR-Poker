#!/bin/bash
# pale3.sh (b5700/WORDS_2b.md, pushed before this tool): the ONE rough draw of B5710 (1): VT95r, the laugh's peak, 70 degrees, 1280 x 720, the aim turned to
# (-0.860745, 1.23, 0.001673), label k2_r70t, by drawk2.sh on the base tree b581e6db in the scratch clone /dev/shm/c79. pale2.sh's guard and its end. A failed
# draw is not tried again. The clone goes back to d3a519d4 at the end. The read (pale3.py) is run after, by hand.
set -u; R=/home/user/workspace/VR-Poker; T=$R/pipeline/mouth/trials; O=/dev/shm/mi/b5700; C=/dev/shm/c79; mkdir -p $O; export TMPDIR=/dev/shm/mi/tmp; export PYTHONDONTWRITEBYTECODE=1
VT=/dev/shm/mi/vt95/VT95r/vince-head.rough.glb; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b
fin() { cd $C && git checkout -q --detach $BACK; echo "the scratch clone is back at $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"; echo "$1" > $O/pale3.done; echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end ($1): root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; exit $2; }
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; fin stopped 7; }; }
echo "VT95r: sha256 $(sha256sum $VT | cut -c1-64)"
cd $C && git checkout -q --detach b581e6db7d37679ff6d6a1959c96f95dabb93501 || { echo "STOPPED: checkout failed"; fin checkout 3; }
echo "the base tree: HEAD $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"
P=/dev/shm/mi/lit/k2_r70t/vince_rough_cam_laugh.png; [ -e $P ] && { echo "the still k2_r70t is there already"; fin there 6; }
chk "the draw k2_r70t (70 degrees, 1280 x 720, the aim -0.860745,1.23,0.001673)"; bash $T/b5700/drawk2.sh k2_r70t $VT 70 1280 720 -0.860745,1.23,0.001673 > $O/pale3.k2_r70t.out 2>&1; grep " s; " $O/pale3.k2_r70t.out | cut -c1-200
if grep -q FAILED $O/pale3.k2_r70t.out || [ ! -f $P ]; then echo "STOPPED: the draw k2_r70t failed; no second try"; tail -3 $O/pale3.k2_r70t.out | cut -c1-300; fin drawfailed 5; fi
echo "k2_r70t: $(stat -c %s $P) B, sha256 $(sha256sum $P | cut -c1-16)"
fin done 0
