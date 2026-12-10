#!/bin/bash
# run98.sh (BARS_r98.md, pushed before any tool): VT98r's chain, one thing at a time, everything into /dev/shm: (R3) before; (R0); the ONE build (paint9.py, R2);
# (R6) bar4s.py at the widest speech and the laugh's peak; on the base tree b581e6db in the scratch clone /dev/shm/c79: (R5) the five files with VT95r, then with
# VT98r, (R4) the 47 rows with VT98r (film VT96f's made file in the film head's place each time), heads put back; the ONE draw (rough, widest speech, close 13.3
# degrees); the clone back at d3a519d4; rows98.py; read98.py after; (R3) after. A failed step stops the chain; no second try.
set -u; R=/home/user/workspace/VR-Poker; D=$R/pipeline/mouth/trials/b5648/rough; T=$R/pipeline/mouth/trials; O=/dev/shm/mi/vt98; C=/dev/shm/c79; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp; mkdir -p $O
FILM=/dev/shm/mi/vt96/made/vince-head.film.glb; WAS=/dev/shm/mi/vt95/VT95r/vince-head.rough.glb; NEW=$O/VT98r/vince-head.rough.glb; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b
OWN="tests/faces.b3670-vince-opening.test.ts tests/world.vince.mouthbox.test.ts tests/world.vince.mouth-switch.test.ts tests/mouth.bake.test.ts tests/pipeline.mouth.bytes.test.ts"
fin() { echo "$1" > $O/run.done; echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end ($1): root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; exit $2; }
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (R8)"; fin stopped 7; }; }
vt() { node node_modules/vitest/vitest.mjs run --project unit $2 --reporter=default --reporter=json --outputFile=$O/$1.json > $O/$1.log 2>&1; echo "$1: exit $?, $(( $(date +%s) - t0 )) s"; [ -s $O/$1.json ] || { echo "STOPPED: no file $1.json; $(tail -2 $O/$1.log | cut -c1-200)"; git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; git checkout -q --detach $BACK; fin norows 4; }; }
echo "(R3) the film file before: sha256 $(sha256sum $FILM | cut -c1-64); today's rough VT95r: $(sha256sum $WAS | cut -c1-64)"
[ -e /dev/shm/mi/lit/v98B_r13 ] && { echo "the draw's folder is there already"; fin drawthere 6; }
python3 $D/read98.py before || { echo "STOPPED: (R0)"; fin r0 9; }
chk "the build"; python3 $D/paint9.py $D/vince.VT98r.json || { echo "STOPPED: the build or (R2)"; fin build 8; }
cd /dev/shm/mi/bar4
python3 bar4s.py "THE WIDEST SPEECH; rough, VT98r" $NEW /dev/shm/mi/vh2/page_weights.rest.rough.placed.json /dev/shm/mi/lit/shares_cull/wide.rough.fitted.npz
python3 bar4s.py "THE LAUGH'S PEAK; rough, VT98r" $NEW /dev/shm/mi/vh2/page_weights.laugh.rough.placed.json /dev/shm/mi/lit/shares_cull/laugh.rough.fitted.npz asthestill
cd $C && git checkout -q --detach b581e6db7d37679ff6d6a1959c96f95dabb93501 || { echo "STOPPED: checkout failed"; fin checkout 3; }
echo "the base tree: HEAD $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"
chk "(R5) the five files with VT95r"; cp $FILM public/assets/men/vince-head.film.glb; cp $WAS public/assets/men/vince-head.rough.glb; echo "heads in place: film $(sha256sum public/assets/men/vince-head.film.glb | cut -c1-8), rough $(sha256sum public/assets/men/vince-head.rough.glb | cut -c1-8)"; t0=$(date +%s); vt own.before "$OWN"
chk "(R5) the five files with VT98r"; cp $NEW public/assets/men/vince-head.rough.glb; echo "heads in place: film $(sha256sum public/assets/men/vince-head.film.glb | cut -c1-8), rough $(sha256sum public/assets/men/vince-head.rough.glb | cut -c1-8)"; t0=$(date +%s); vt own.after "$OWN"
chk "(R4) the 47 rows with VT98r"; t0=$(date +%s); vt rows.B tests/faces.head.vince.test.ts
git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; echo "heads put back; status: $(git status --short | tr '\n' ' ')"
chk "the ONE draw"; bash $T/b5288/tongue/drawlit94c.sh v98B_r13 rough $NEW wide 13.3 > $O/draw.out 2>&1; grep " s; " $O/draw.out | cut -c1-200
if grep -q FAILED $O/draw.out || [ ! -f /dev/shm/mi/lit/v98B_r13/vince_rough_cam_aaWidest.png ]; then echo "STOPPED: the draw failed; no second try"; tail -3 $O/draw.out | cut -c1-300; cd $C && git checkout -q --detach $BACK; fin drawfailed 5; fi
cd $C && git checkout -q --detach $BACK; echo "the scratch clone is back at $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"
python3 $D/rows98.py; python3 $D/read98.py after $O/b5648_vt98r.png
echo "(R3) the film file after: sha256 $(sha256sum $FILM | cut -c1-64); film files built by this trial: $(ls $O/VT98r/*.film.glb 2>/dev/null | wc -l); today's rough VT95r after: $(sha256sum $WAS | cut -c1-8)"; fin done 0
