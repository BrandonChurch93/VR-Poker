#!/bin/bash
# looksweep.sh <w> ...: B3607 (3), bar 3 by the repo's own tool (pipeline/mouth/look.py, the laugh, seat and front) on the faces' owner's Sal head with the two
# mouthLowerDown shapes held at each weight (bakeshape.py on /tmp/fo); the bake is removed after its look. One run at a time; outputs in /tmp/mi/lk54.
cd /home/user/workspace/VR-Poker
for w in "$@"; do D=/tmp/fow$w; mkdir -p $D
  for t in film rough; do
    /tmp/mi/guard.sh > /dev/null || exit 3
    python3 /tmp/mi/bakeshape.py /tmp/fo/sal-head.$t.glb $D/sal-head.$t.glb mouthLowerDownLeft=$w mouthLowerDownRight=$w > /tmp/mi/lk54/W$w.$t.bake.log 2>&1 || { echo FAILED bake $w $t; continue; }
    python3 pipeline/mouth/look.py --man sal --tier $t --glb $D/sal-head.$t.glb --faces laugh --views seat,front --png /tmp/mi/lk54/W$w$t --out /tmp/mi/lk54/W$w.$t.look.json > /tmp/mi/lk54/W$w.$t.log 2>&1 || echo FAILED $w $t
  done; rm -rf $D
done
python3 - "$@" <<'PY'
import json, sys
S = 0.28
print(f"sheet's own number (sheet_teeth.py on the /tmp copy of F1): {S}; bar 3 = {S*0.8:.3f} to {S*1.2:.3f}")
for w in sys.argv[1:]:
    for t in ('film', 'rough'):
        l = json.load(open(f'/tmp/mi/lk54/W{w}.{t}.look.json'))
        for v, d in l.items():
            m = d['middle']; r = m['upperTeethHeightPx'] / m['openingHeightPx']
            print(f"w {w} {t} {v}: upper {m['upperTeethHeightPx']} px over opening {m['openingHeightPx']} px = {r:.4f} ({(r/S-1)*100:+.1f} percent) {'in' if S*0.8 <= r <= S*1.2 else 'OUTSIDE'}; shows upper {d['shows']['upperTeeth']} lower {d['shows']['lowerTeeth']} tongue {d['shows']['tongue']}; see-through {d['seeThrough']}; outside the lips {d['pieceSeenOutsideTheLipsOutline']} (over 1 px off {d['ofThoseMoreThanAPixelOffTheOutline']})")
PY
