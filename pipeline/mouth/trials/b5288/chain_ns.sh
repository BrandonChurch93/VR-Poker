#!/bin/bash
# chain_ns.sh: the lead's B5288 (3), "which light or shade puts them there": the rough tier's lit stills again with NO SHADOW MAPS, one at a time, the fitted
# pair then the placed pair, the laugh then the widest speech. For the measure alone the scratch clone /dev/shm/c79 (d3a519d4, unpushed) has ONE line of
# src/capture/api.ts changed (proofb29.mjs's own note names it): renderer.shadowMap.enabled = true  ->  = new URLSearchParams(location.search).get("noshadow") !== "1"
# and the line is put back by `git checkout` at the end, whatever happens. Nothing of the game is committed from it.
cd /dev/shm/c79 || exit 1
python3 - <<'PY'
p = "src/capture/api.ts"; s = open(p).read(); old = "  renderer.shadowMap.enabled = true;\n"; assert s.count(old) == 1
open(p, "w").write(s.replace(old, '  renderer.shadowMap.enabled = new URLSearchParams(location.search).get("noshadow") !== "1";\n'))
PY
git diff --stat | tail -1
V=/dev/shm/mi/v79; st=done
for s in fitted placed; do for m in laugh wide; do
  if [ $s = placed ]; then G=$V/in/vince-head.rough.glb; else G=$V/VT90Rp/vince-head.rough.glb; fi
  bash /dev/shm/mi/lit/drawlit_ns.sh ${s}_ns rough $G $m
  if [ $m = laugh ]; then P=/dev/shm/mi/lit/${s}_ns/vince_rough_cam_laugh.png; else P=/dev/shm/mi/lit/${s}_ns/vince_rough_cam_aaWidest.png; fi
  [ -f $P ] || { echo "NO STILL $s $m: stopped"; st=stopped; break 2; }
done; done
cd /dev/shm/c79 && git checkout -q src/capture/api.ts && echo "api.ts put back: $(git status --short | tr '\n' ' ')"
echo $st > /dev/shm/mi/lit/chain_ns.done
