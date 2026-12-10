#!/bin/bash
# run102.sh (b5711/BARS_p6.md, pushed before; B5718 (2); run101.sh and b5695/draws101.sh with the names, the base and the bars' letters changed): VT102f's chain,
# one thing at a time, everything into /dev/shm: (Q8) before; the ONE build (move102.py by this folder's recipe; (Q2)); (Q1) by the lay; (Q6) bar4s.py at the
# widest speech and the laugh; on the base tree b581e6db in /dev/shm/c79: (Q7) the four files and the 47 rows with VT102f (rough VT95r in the rough place),
# heads put back; then the four film draws, one at a time, each only if every bar before it held, each read at once: the widest speech close ((Q3), (Q4), (Q5)'s
# (T1), (T2), (P7), (T2s)); the laugh's peak close ((Q3), (L1)); the widest speech from the seat ((Q3), (P3s)); the laugh's peak from the seat ((Q3), (P3s)).
# The clone back at d3a519d4; (Q8) after. A failed step or a bar NOT MET stops the chain; no second try.
set -u; R=/home/user/workspace/VR-Poker; D=$R/pipeline/mouth/trials/b5718; T=$R/pipeline/mouth/trials; O=/dev/shm/mi/vt102; C=/dev/shm/c79; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp; mkdir -p $O
WAS=/dev/shm/mi/vt101/VT101f/vince-head.film.glb; ROUGH=/dev/shm/mi/vt95/VT95r/vince-head.rough.glb; CR=/dev/shm/mi/vt95/ctl/vince-head.rough.glb; NEW=$O/VT102f/vince-head.film.glb; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b
OWN="tests/faces.b3670-vince-opening.test.ts tests/world.vince.mouth-switch.test.ts tests/mouth.bake.test.ts tests/pipeline.mouth.bytes.test.ts"
shas() { echo "(Q8) $1: VT101f $(sha256sum $WAS | cut -c1-64); the rough VT95r $(sha256sum $ROUGH | cut -c1-8); the carried rough $(sha256sum $CR | cut -c1-8); agent/mouth-inside-carried on origin as last fetched: $(cd $R && git rev-parse origin/agent/mouth-inside-carried 2>/dev/null | cut -c1-8)"; }
fin() { cd $C && [ "$(git rev-parse HEAD)" != "$BACK" ] && { git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb 2>/dev/null; git checkout -q --detach $BACK; }; echo "the scratch clone is at $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"; shas after; echo "$1" > $O/run.done; echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end ($1): root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; exit $2; }
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (Q9)"; fin stopped 7; }; }
vt() { node node_modules/vitest/vitest.mjs run --project unit $2 --reporter=default --reporter=json --outputFile=$O/$1.json > $O/$1.log 2>&1; echo "$1: exit $?, $(( $(date +%s) - t0 )) s"; [ -s $O/$1.json ] || { echo "STOPPED: no file $1.json; $(tail -2 $O/$1.log | cut -c1-200)"; fin norows 4; }; }
rd() { python3 $D/read102.py "$@" || { echo "STOPPED: read102.py $* : a bar NOT MET (or the tool stopped); the chain ends here"; fin "notmet-$1" 8; }; }
shas before
[ -e /dev/shm/mi/lit/v102B_f13 ] || [ -e /dev/shm/mi/lit/v102B_f70 ] && { echo "a draw's folder is there already"; fin drawthere 6; }
chk "the build"; python3 $D/move102.py $D/vince.VT102f.json || { echo "STOPPED: the build or (Q2)"; fin build 8; }
cd /dev/shm/mi; chk "(Q1)"; rd lay
cd /dev/shm/mi/bar4; chk "(Q6)"
python3 bar4s.py "THE WIDEST SPEECH; film, VT102f" $NEW /dev/shm/mi/vh2/page_weights.rest.film.placed.json /dev/shm/mi/lit/shares_cull/wide.film.fitted.npz > $O/bar4.out 2>&1
python3 bar4s.py "THE LAUGH'S PEAK; film, VT102f" $NEW /dev/shm/mi/vh2/page_weights.laugh.film.placed.json /dev/shm/mi/lit/shares_cull/laugh.film.fitted.npz asthestill >> $O/bar4.out 2>&1
cd /dev/shm/mi; rd bar4 $O/bar4.out
cd $C && git checkout -q --detach b581e6db7d37679ff6d6a1959c96f95dabb93501 || { echo "STOPPED: checkout failed"; fin checkout 3; }
echo "the base tree: HEAD $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"
chk "(Q7) the four files with VT102f"; cp $NEW public/assets/men/vince-head.film.glb; cp $ROUGH public/assets/men/vince-head.rough.glb; echo "heads in place: film $(sha256sum public/assets/men/vince-head.film.glb | cut -c1-8), rough $(sha256sum public/assets/men/vince-head.rough.glb | cut -c1-8)"; t0=$(date +%s); vt own.after "$OWN"
chk "(Q7) the 47 rows with VT102f"; t0=$(date +%s); vt rows.B tests/faces.head.vince.test.ts
git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; echo "heads put back; status: $(git status --short | tr '\n' ' ')"
python3 $D/rows102.py || { echo "STOPPED: (Q7) NOT MET"; fin notmet-q7 8; }
draw() { fn=$([ $2 = laugh ] && echo laugh || echo aaWidest); cd $C; chk "the draw $1 $2 $3"; bash $T/b5288/tongue/drawlit94c.sh $1 film $NEW $2 $3 > $O/draw.$1.$2.out 2>&1; grep " s; " $O/draw.$1.$2.out | cut -c1-200
  if grep -q FAILED $O/draw.$1.$2.out || [ ! -f /dev/shm/mi/lit/$1/vince_film_cam_$fn.png ]; then echo "STOPPED: the draw $1 $2 failed; no second try"; tail -3 $O/draw.$1.$2.out | cut -c1-300; fin drawfailed 5; fi
  echo "$1 $fn: $(stat -c %s /dev/shm/mi/lit/$1/vince_film_cam_$fn.png) B, sha256 $(sha256sum /dev/shm/mi/lit/$1/vince_film_cam_$fn.png | cut -c1-16)"; cd /dev/shm/mi; }
draw v102B_f13 wide 13.3; rd q3 wide 13.3; rd g1; rd close
draw v102B_f13 laugh 13.3; rd q3 laugh 13.3; rd laugh
draw v102B_f70 wide 70; rd q3 wide 70; rd seat wide
draw v102B_f70 laugh 70; rd q3 laugh 70; rd seat laugh
fin done 0
