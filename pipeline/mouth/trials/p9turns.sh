#!/bin/bash
# p9turns.sh: B4003 (a), the stiff turn of the lower row and its gum in mouthLowerDownLeft at p9's 0.40, about the line of sight through x +15 mm
# (Sal's left end down), the same turn on both tiers, at 3, 5, 7 and 9 degrees: each fitted on f7bf99f0d's json with the one key lowerRowTurnIn added,
# then read by lowstrip on both tiers and both cameras (turnread.sh), the rows' nearest approach (rowsnear.py) and the fit's own count of points
# through the flesh. One thing at a time; each fitted pair is deleted after its read unless KEEP names its degrees.
cd /tmp/wtfit
for A in 3 5 7 9; do
  D=/tmp/salT/t$A; mkdir -p $D/out
  python3 - $A <<'PY'
import json, sys
A = float(sys.argv[1]); d = json.load(open('pipeline/mouth/fit/sal.json'))
for t in ('film', 'rough'): d[t]['lowerRowTurnIn'] = {"mouthLowerDownLeft": {"atWeight": 0.40, "rollDeg": A, "rollAtXMm": 15.0}}
d['trialTurn'] = f"B4003 (a), a trial for p9, not landed: as it stands (f7bf99f0d's fit) with one key on both tiers: the lower row and its gum turned as one stiff thing in mouthLowerDownLeft at p9's 0.40, {A:g} degrees about the line of sight through x +15 mm at the tops' height, Sal's left end down. The same turn on both tiers (one jaw). The pivot's x is the builder's choice by the no-fit scan (stiffscan.py roll)."
json.dump(d, open(f'/tmp/salT/t{int(A)}/sal.json', 'w'), indent=1)
PY
  for T in rough film; do /tmp/mi/guard.sh > /dev/null || { echo "guard stopped $A $T"; exit 1; }
    python3 pipeline/mouth/fit_mouth_first.py --man sal --tier $T --in /tmp/sal156/in/sal-head.$T.glb --out $D/out/sal-head.$T.glb --report $D/sal.$T.json --from 156c8682fb8e909fe679d732ea5d68415578bf25 --fit $D/sal.json > $D/log.$T.txt 2>&1 || { echo "fit failed $A $T"; exit 1; }; done
  { echo "## turn $A degrees about x +15 (fitted)"; (cd /tmp/mi && ./turnread.sh p9t$A $D/out/sal-head.film.glb $D/out/sal-head.rough.glb laugh_p9.wts 0.44 -)
    for T in film rough; do echo "rows' nearest approach, $T:"; (cd /tmp/mi && python3 rowsnear.py $D/out/sal-head.$T.glb rest "$(grep '^speechWidest' poses.txt)" "$(grep '^smile' poses.txt)" "laugh:$(cat laugh_p9.wts)" 2>&1 | tail -6)
      python3 - $D/sal.$T.json $T <<'PY'
import json, sys
a = json.load(open(sys.argv[1])); print(sys.argv[2], 'piece triangles', a['after']['pieceTriangles'], '; points through the flesh', sum(v.get('points', 0) for v in a['throughTheFlesh'].values()), 'over', len(a['throughTheFlesh']), 'faces; room made on teeth:', {k: (v.get('points'), v.get('farthestToothMm')) for k, v in a['roomMade'].items() if v.get('farthestToothMm')})
PY
    done; } > /tmp/salT/t$A.txt 2>&1
  [ "$A" = "${KEEP:-7}" ] || rm -rf $D/out
  echo "turn $A read $(date +%T) $(df -m / | tail -1 | awk '{print $4}') MB"
done
touch /tmp/salT/done
