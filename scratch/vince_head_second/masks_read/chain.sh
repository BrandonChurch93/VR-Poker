#!/bin/bash
# chain.sh: B5571 (3) and B5612: the faces' owner's two mended stick tests (18852ea5; blobs d1904fea, 642e44eb), unedited, laid on the game tree a47f466e,
# each file alone, one run at a time: with the toothpick make's pair (film 71d6282d, rough b176a7e3), then a COPY of the mended lip test that hands
# out its five pictures (mk_where5.py; no count and no bar changed), then with the placed pair. The tree is put back after each run. Nothing beside it.
set -u; G=/tmp/vh/game; M=/tmp/vh/masks; O=$M/out; mkdir -p $O; P=/tmp/vh/stick/trial/pair
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
run() { # name pair-or-placed testfile [copy]
  local N=$1 WHO=$2 T=$3 CP=${4:-}
  rm -rf /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; cd $G; B0=$(git status --porcelain | grep -v node_modules | md5sum)
  echo "== $N BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
  cp $M/faces.vince-pick-lip-crossing.browser.test.ts $M/faces.vince-pick-teeth-slit.browser.test.ts tests/
  if [ "$WHO" != placed ]; then cp $P/vince-head.film.glb $P/vince-head.rough.glb public/assets/men/; fi
  echo "laid: head $(git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb | cut -c1-8 | tr '\n' ' ') tests $(git hash-object tests/faces.vince-pick-lip-crossing.browser.test.ts tests/faces.vince-pick-teeth-slit.browser.test.ts | cut -c1-8 | tr '\n' ' ')"
  if [ -n "$CP" ]; then python3 -B $M/mk_where5.py $G; T=tests/zz_pick_where5.browser.test.ts; fi
  s=$(date +%s); WHERE_OUT=$O WHERE_NAME=$N NO_COLOR=1 npx vitest run $T > $M/$N.log 2>&1; echo "vitest exit $? in $(( $(date +%s) - s )) s"
  rm -f tests/zz_pick_where5.browser.test.ts; git checkout -q -- public tests pipeline 2>/dev/null
  B1=$(git status --porcelain | grep -v node_modules | md5sum); [ "$B0" = "$B1" ] && echo "tree back: $(git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb tests/faces.vince-pick-lip-crossing.browser.test.ts | cut -c1-8 | tr '\n' ' ')" || echo "TREE NOT BACK"
  grep -E "MEASURED|Tests |Test Files" $M/$N.log | cut -c1-520
  echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p')"
}
run M1a make tests/faces.vince-pick-lip-crossing.browser.test.ts
run M1b make tests/faces.vince-pick-teeth-slit.browser.test.ts
run M1c make tests/faces.vince-pick-lip-crossing.browser.test.ts copy
run M2a placed tests/faces.vince-pick-lip-crossing.browser.test.ts
run M2b placed tests/faces.vince-pick-teeth-slit.browser.test.ts
echo CHAIN DONE
