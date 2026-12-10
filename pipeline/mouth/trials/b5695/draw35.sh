#!/bin/bash
# draw35.sh (b5695/WORDS_b5695.md (c), pushed before this tool; draws101.sh cut to one job): ONE lit still of rough VT95r 27ea6640 at the laugh's peak from seat 1's eye
# at 35 degrees upright, on the base tree b581e6db in the scratch clone /dev/shm/c79, by drawlit94c.sh (label lmB_r35); then the read px7.py. No build.
# A failed draw stops; no second try. The clone goes back to d3a519d4 at the end.
set -u; R=/home/user/workspace/VR-Poker; T=$R/pipeline/mouth/trials; O=/dev/shm/mi/vt101; C=/dev/shm/c79; export TMPDIR=/dev/shm/mi/tmp; export PYTHONDONTWRITEBYTECODE=1; NEW=/dev/shm/mi/vt95/VT95r/vince-head.rough.glb; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b
fin() { cd $C && git checkout -q --detach $BACK; echo "the scratch clone is back at $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"; echo "$1" > $O/draw35.done; echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end ($1): root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; exit $2; }
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; fin stopped 7; }; }
echo "the rough file: sha256 $(sha256sum $NEW | cut -c1-64)"
cd $C && git checkout -q --detach b581e6db7d37679ff6d6a1959c96f95dabb93501 || { echo "STOPPED: checkout failed"; fin checkout 3; }
echo "the base tree: HEAD $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"
P=/dev/shm/mi/lit/lmB_r35/vince_rough_cam_laugh.png; [ -e $P ] && { echo "the still lmB_r35 laugh is there already"; fin there 6; }
chk "the draw lmB_r35 laugh 35"; bash $T/b5288/tongue/drawlit94c.sh lmB_r35 rough $NEW laugh 35 > $O/draw35.draw.out 2>&1; grep " s; " $O/draw35.draw.out | cut -c1-200
if grep -q FAILED $O/draw35.draw.out || [ ! -f $P ]; then echo "STOPPED: the draw failed; no second try"; tail -3 $O/draw35.draw.out | cut -c1-300; fin drawfailed 5; fi
echo "lmB_r35 laugh: $(stat -c %s $P) B, sha256 $(sha256sum $P | cut -c1-16)"
cd $C && git checkout -q --detach $BACK
chk "the read px7.py"; cd /dev/shm/mi && python3 $T/b5695/px7.py > $O/px7.out 2>&1 || { echo "STOPPED: px7.py failed"; tail -4 $O/px7.out | cut -c1-300; fin readfailed 4; }
fin done 0
