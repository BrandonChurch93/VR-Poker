#!/bin/bash
# part_fall_draw.sh <way> <tier> -- ONE draw of part_fall (words and bars: part_fall_words.txt, pushed before this tool existed).
# way: asis | cap0 | boxz | both; tier: rough | film. It keeps a copy of the export's src/world/lights.ts in /dev/shm/vh (made once, at the
# first call; its blob is the trial's "before" blob), writes the way's one or two lines into the export's file (V3 checked before the draw),
# runs join_rest_draw.sh as it stands with the clone's head file of the tier (for asis with L_C_<tier> as the control folder, V1; for the other
# ways also against L_C_<tier>, so the print has the px that differ from the kept stills), puts the kept copy back, and checks V2.
# Nothing is committed anywhere; the clone is not written. Refuses beside another run; reads root's free MB first (V4).
WAY="$1"; TIER="$2"; T=/tmp/vh/tip; F=$T/src/world/lights.ts; K=/dev/shm/vh/lights.ts.part_fall.kept; C=/home/user/workspace/VR-Poker
case "$WAY" in asis|cap0|boxz|both) ;; *) echo "usage: way"; exit 2;; esac
case "$TIER" in rough|film) ;; *) echo "usage: tier"; exit 2;; esac
if pgrep -f 'chrome|vitest|vite|tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5|tar -xz' | cut -c1-120 | head -3; exit 9; fi
FREE=$(df -m / | awk 'NR==2{print $4}'); echo "part_fall_draw.sh $WAY $TIER | $(TZ=America/Boise date '+%-I:%M:%S %p') MT | V4: root free $FREE MB (no draw under 1,640)"
[ "$FREE" -ge 1640 ] || { echo "V4 STOPS THE DRAW"; exit 4; }
[ -f $K ] || { cp $F $K; echo "kept copy made: blob $(git hash-object --no-filters $K), $(wc -c < $K) B"; }
B0=$(git hash-object --no-filters $K); [ "$(git hash-object --no-filters $F)" = "$B0" ] || { echo "V2 NOT MET BEFORE THE DRAW: the export's lights.ts is not the kept copy"; exit 5; }
export PYTHONDONTWRITEBYTECODE=1
(ulimit -v 3000000; python3 -B - "$WAY" "$K" "$F" <<'PY') || { cp $K $F; echo "V3 NOT MET: no draw; the kept copy is put back: $(git hash-object --no-filters $F)"; exit 3; }
import sys
way, K, F = sys.argv[1:4]; L = open(K).read().split("\n"); N = list(L)
cap = ("    downCap: 0.42,", "    downCap: 0,"); box = ("    mouthBox: [0.0, -0.102, 0.010, 0.036, 0.012, 0.018],", "    mouthBox: [0.0, -0.102, 0.059, 0.036, 0.012, 0.018],")
assert L[140] == "  vince: {" and L[150] == cap[0] and L[154] == box[0] and L[155] == "  },", (L[140], L[150], L[154], L[155])
if way in ("cap0", "both"): N[150] = cap[1]
if way in ("boxz", "both"): N[154] = box[1]
d = [i + 1 for i in range(len(L)) if L[i] != N[i]]; want = {"asis": [], "cap0": [151], "boxz": [155], "both": [151, 155]}[way]
assert d == want and len(N) == len(L), (d, want)
open(F, "w").write("\n".join(N))
print("V3 MET: way %s: lines of the export's lights.ts that differ from the kept copy: %d %s" % (way, len(d), d))
for i in d: print("    %d: %s   (kept: %s)" % (i, N[i - 1], L[i - 1]))
PY
echo "the export's lights.ts at the draw: blob $(git hash-object --no-filters $F) (kept copy $B0)"
N=V_${WAY}_${TIER}
bash /tmp/vh/joinrest/join_rest_draw.sh $N $TIER $C/public/assets/men/vince-head.$TIER.glb /tmp/vh/joinrest/L_C_$TIER; ec=$?
cp $K $F; A=$(git hash-object --no-filters $F)
[ -d /tmp/vh/joinrest/$N ] && cp /tmp/vh/joinrest/L_C_$TIER/restb.$TIER.json /tmp/vh/joinrest/$N/restb.$TIER.json
echo "V2: after the draw the export's lights.ts blob $A; the kept copy $B0: $([ "$A" = "$B0" ] && echo MET || echo NOT MET) | clone status lines $(git -C $C status --short | wc -l) | draw exit $ec | root free $(df -m / | awk 'NR==2{print $4}') MB | $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
exit $ec
