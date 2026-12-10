#!/bin/bash
# run101.sh (BARS_f101.md, pushed before any tool of the trial; run100.sh with the names, the base, the pose and the bars letters changed): VT101f chain, one thing
# at a time, everything into /dev/shm: (G7) before; (G0); the ONE build (../f100/paint100.py by this folder recipe; its print "(L3)" is (G2) here); (G6) bar4s.py
# at the widest speech and the laugh; on the base tree b581e6db in /dev/shm/c79: (G5) the four files and the 47 rows with VT101f (rough VT95r in the rough place),
# heads put back; the ONE draw (film, the widest speech, close 13.3 degrees); the clone back at d3a519d4; rows101.py; read101.py after; (G7) after. A failed step
# stops the chain; no second try.
set -u; R=/home/user/workspace/VR-Poker; D=$R/pipeline/mouth/trials/b5675/f101; T=$R/pipeline/mouth/trials; O=/dev/shm/mi/vt101; C=/dev/shm/c79; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp; mkdir -p $O
WAS=/dev/shm/mi/vt100/VT100f/vince-head.film.glb; V99=/dev/shm/mi/vt99/VT99f/vince-head.film.glb; ROUGH=/dev/shm/mi/vt95/VT95r/vince-head.rough.glb; NEW=$O/VT101f/vince-head.film.glb; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b
OWN="tests/faces.b3670-vince-opening.test.ts tests/world.vince.mouth-switch.test.ts tests/mouth.bake.test.ts tests/pipeline.mouth.bytes.test.ts"
fin() { echo "$1" > $O/run.done; echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end ($1): root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; exit $2; }
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (G8)"; fin stopped 7; }; }
vt() { node node_modules/vitest/vitest.mjs run --project unit $2 --reporter=default --reporter=json --outputFile=$O/$1.json > $O/$1.log 2>&1; echo "$1: exit $?, $(( $(date +%s) - t0 )) s"; [ -s $O/$1.json ] || { echo "STOPPED: no file $1.json; $(tail -2 $O/$1.log | cut -c1-200)"; git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; git checkout -q --detach $BACK; fin norows 4; }; }
echo "(G7) the rough file before: sha256 $(sha256sum $ROUGH | cut -c1-64); the base film VT100f: $(sha256sum $WAS | cut -c1-64); VT99f: $(sha256sum $V99 | cut -c1-64)"
[ -e /dev/shm/mi/lit/v101B_f13 ] && { echo "the draw's folder is there already"; fin drawthere 6; }
chk "(G0)"; python3 $D/read101.py before || { echo "STOPPED: (G0)"; fin l0 9; }
chk "the build"; python3 $D/../f100/paint100.py $D/vince.VT101f.json || { echo "STOPPED: the build or (G2)"; fin build 8; }
cd /dev/shm/mi/bar4
python3 bar4s.py "THE WIDEST SPEECH; film, VT101f" $NEW /dev/shm/mi/vh2/page_weights.rest.film.placed.json /dev/shm/mi/lit/shares_cull/wide.film.fitted.npz
python3 bar4s.py "THE LAUGH'S PEAK; film, VT101f" $NEW /dev/shm/mi/vh2/page_weights.laugh.film.placed.json /dev/shm/mi/lit/shares_cull/laugh.film.fitted.npz asthestill
cd $C && git checkout -q --detach b581e6db7d37679ff6d6a1959c96f95dabb93501 || { echo "STOPPED: checkout failed"; fin checkout 3; }
echo "the base tree: HEAD $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"
chk "(G5) the four files with VT101f"; cp $NEW public/assets/men/vince-head.film.glb; cp $ROUGH public/assets/men/vince-head.rough.glb; echo "heads in place: film $(sha256sum public/assets/men/vince-head.film.glb | cut -c1-8), rough $(sha256sum public/assets/men/vince-head.rough.glb | cut -c1-8)"; t0=$(date +%s); vt own.after "$OWN"
chk "(G5) the 47 rows with VT101f"; t0=$(date +%s); vt rows.B tests/faces.head.vince.test.ts
git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; echo "heads put back; status: $(git status --short | tr '\n' ' ')"
chk "the ONE draw"; bash $T/b5288/tongue/drawlit94c.sh v101B_f13 film $NEW wide 13.3 > $O/draw.out 2>&1; grep " s; " $O/draw.out | cut -c1-200
if grep -q FAILED $O/draw.out || [ ! -f /dev/shm/mi/lit/v101B_f13/vince_film_cam_aaWidest.png ]; then echo "STOPPED: the draw failed; no second try"; tail -3 $O/draw.out | cut -c1-300; cd $C && git checkout -q --detach $BACK; fin drawfailed 5; fi
cd $C && git checkout -q --detach $BACK; echo "the scratch clone is back at $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"
python3 $D/rows101.py; python3 $D/read101.py after $O/b5675_vt101f.png
echo "(G7) the rough file after: sha256 $(sha256sum $ROUGH | cut -c1-64); rough files built by this trial: $(ls $O/VT101f/*.rough.glb 2>/dev/null | wc -l); the base film VT100f after: $(sha256sum $WAS | cut -c1-8); VT99f after: $(sha256sum $V99 | cut -c1-8)"; fin done 0
