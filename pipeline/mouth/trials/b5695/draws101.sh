#!/bin/bash
# draws101.sh (b5695/WORDS_b5695.md (a), pushed before this tool; b5660/draws101.sh with the names changed): the three missing lit stills of VT101f on the base tree b581e6db in the scratch clone /dev/shm/c79,
# one at a time by drawlit94c.sh: the laugh's peak close (13.3 degrees), the widest speech from the seat (70), the laugh's peak from the seat (70). No build.
# A failed draw stops the chain; no second try. The clone goes back to d3a519d4 at the end.
set -u; R=/home/user/workspace/VR-Poker; T=$R/pipeline/mouth/trials; O=/dev/shm/mi/vt101; C=/dev/shm/c79; export TMPDIR=/dev/shm/mi/tmp; NEW=$O/VT101f/vince-head.film.glb; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b
fin() { cd $C && git checkout -q --detach $BACK; echo "the scratch clone is back at $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"; echo "$1" > $O/draws101.done; echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end ($1): root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; exit $2; }
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; fin stopped 7; }; }
echo "the trial's file: sha256 $(sha256sum $NEW | cut -c1-64)"
cd $C && git checkout -q --detach b581e6db7d37679ff6d6a1959c96f95dabb93501 || { echo "STOPPED: checkout failed"; fin checkout 3; }
echo "the base tree: HEAD $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"
for job in "v101B_f13 laugh 13.3" "v101B_f70 wide 70" "v101B_f70 laugh 70"; do
  set -- $job; fn=$([ $2 = laugh ] && echo laugh || echo aaWidest); [ -e /dev/shm/mi/lit/$1/vince_film_cam_$fn.png ] && { echo "the still $1 $fn is there already"; fin there 6; }
  chk "the draw $1 $2"; bash $T/b5288/tongue/drawlit94c.sh $1 film $NEW $2 $3 > $O/draws101.$1.$2.out 2>&1; grep " s; " $O/draws101.$1.$2.out | cut -c1-200
  if grep -q FAILED $O/draws101.$1.$2.out || [ ! -f /dev/shm/mi/lit/$1/vince_film_cam_$fn.png ]; then echo "STOPPED: the draw $1 $2 failed; no second try"; tail -3 $O/draws101.$1.$2.out | cut -c1-300; fin drawfailed 5; fi
done
for d in v99B_f13 v99B_f70 v101B_f13 v101B_f70; do for fn in aaWidest laugh; do p=/dev/shm/mi/lit/$d/vince_film_cam_$fn.png; echo "$d $fn: $(stat -c %s $p) B, sha256 $(sha256sum $p | cut -c1-16)"; done; done
fin done 0
