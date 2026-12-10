#!/bin/bash
# chain_sal.sh (B5872 (3); WORDS_salpic.md pushed before this tool): four lit stills of Sal, rough, at his laugh's peak, on the joined tip bfa3d3fa in the scratch
# clone /dev/shm/c79, one at a time: the tip's page as it stands and the same page with my carried rough file in the head's place, each close (13.3 degrees) and
# from the seat (70), from the code's seat eye C. Nothing of the page is changed. A failed draw stops the chain; no second try. The clone goes back to d3a519d4.
# No build of any head; no file written to root. Guard: root 500 MB, /dev/shm 900 MB, memory 1,500 MB, load 4.
set -u; R=/home/user/workspace/VR-Poker; O=/dev/shm/mi/b5872; C=/dev/shm/c79; export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1; mkdir -p $O $TMPDIR
TIP=bfa3d3fa81434d2aed95b7bc658c187efdcc04c9; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b; P=pipeline/mouth/proofb29.mjs; G=$O/car.rough.glb
fin() { cd $C && git checkout -q --detach $BACK; echo "the scratch clone is back at $(git rev-parse HEAD); status: [$(git status --short | tr '\n' ' ')]"
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end ($1): root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; echo "$1" > $O/chain.done; exit $2; }
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 500 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; fin stopped 7; }; }
(cd $R && git cat-file blob 523eaa326be4d85375c688671241ac26c4609a32) > $G; echo "the carried rough file: $(stat -c %s $G) B, sha256 $(sha256sum $G | cut -c1-64)"
cd $C && [ -z "$(git status --short | grep -v "^?? $P\$")" ] || { echo "STOPPED: the scratch clone is not as it was left: $(git status --short | tr '\n' ' ')"; exit 2; }
git checkout -q --detach $TIP || { echo "STOPPED: checkout of the tip failed"; fin checkout 3; }
echo "the tip's tree: HEAD $(git rev-parse HEAD); status: [$(git status --short | tr '\n' ' ')]; the tip's rough file: $(stat -c %s public/assets/men/sal-head.rough.glb) B, sha256 $(sha256sum public/assets/men/sal-head.rough.glb | cut -c1-64), git blob $(git hash-object public/assets/men/sal-head.rough.glb | cut -c1-8)"
for job in "tip_f13 13.3 -" "tip_f70 70 -" "car_f13 13.3 $G" "car_f70 70 $G"; do
  set -- $job; o=$O/$1; f=$o/sal_rough_cam_laugh.png; [ -e $f ] && { echo "the still $1 is there already"; fin there 6; }; mkdir -p $o
  chk "the draw $1"; t0=$(date +%s); x=""; [ "$3" != "-" ] && x="--head $3"
  bash -c "/tmp/mi/guard.sh && cd $C && node $P --man Sal --tiers rough --views cam --cam 0,1.20,0.90,0,1.20,-0.859,$2 --w 1280 --h 720 --preset hand.before-draw --out $o --faces laugh $x > $o/log.txt 2>&1 || echo FAILED draw $1"
  echo "$1: $(( $(date +%s) - t0 )) s; $(grep -v WARN $o/log.txt | grep . | tail -2 | cut -c1-200 | tr '\n' ' ')"
  if grep -q FAILED $o/log.txt || [ ! -f $f ]; then echo "STOPPED: the draw $1 failed; no second try"; ls $o | tr '\n' ' '; tail -4 $o/log.txt | cut -c1-300; fin drawfailed 5; fi
  echo "$1: $(stat -c %s $f) B, sha256 $(sha256sum $f | cut -c1-64)"
done
chk "the compare"; python3 $R/pipeline/mouth/trials/b5872/cmp_sal.py $O
fin done 0
