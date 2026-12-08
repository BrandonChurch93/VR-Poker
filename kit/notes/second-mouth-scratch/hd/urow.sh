#!/usr/bin/env bash
# urow.sh <name>...: both tiers by the scratch tool, the plain seat still, three painted seat stills (all the piece; upper teeth; gums), upper_row.py and mo2's dark.
cd /tmp; (for n in "$@"; do for t in rough film; do [ -f /tmp/hd/$n.$t.glb ] || bash /tmp/don/build2s.sh $n $t /tmp/don/t16/$n.fit.json & done; done; wait) | cut -c1-80
cd /tmp/hd
for n in "$@"; do for t in rough film; do
  python3 /tmp/scr/mouth/paint_parts.py --glb $n.$t.glb --out ${n}A.$t.glb --parts 1,2,3,4,5 --colour 1,0,1 >/dev/null; python3 paint_node.py ${n}A.$t.glb ${n}A.$t.glb 1,0,1 teeth_upper teeth_lower >/dev/null
  python3 paint_node.py $n.$t.glb ${n}U.$t.glb 0,1,0 teeth_upper >/dev/null; python3 /tmp/scr/mouth/paint_parts.py --glb $n.$t.glb --out ${n}G.$t.glb --parts 4 >/dev/null
  for k in $n ${n}A ${n}U ${n}G; do [ -f stS/${k}_${t}_laugh.png ] || bash still.sh /tmp/hd/stS $k $t laugh >/dev/null 2>&1; done
  python3 upper_row.py stS/${n}_${t}_laugh.png stS/${n}A_${t}_laugh.png stS/${n}U_${t}_laugh.png stS/${n}G_${t}_laugh.png 617,475,937,693 "$n $t seat"
  python3 dark_mo2.py stS/${n}_${t}_laugh.png 617,475,937,693 "$n $t seat" | cut -c1-80
  rm -f ${n}A.$t.glb ${n}U.$t.glb ${n}G.$t.glb
done; done
python3 - "$@" <<P
import json,glob,sys
for n in sys.argv[1:]:
    bad=[f for f in glob.glob(f'/tmp/hd/stS/{n}*_laugh*.png.record.json') if json.load(open(f)).get('pageErrors')!=[] or not str(json.load(open(f)).get('checkout')).startswith("{'commit': '4afd7ee6e")]
    print(n,'records with a page error or another checkout:', bad)
P
TZ=America/Boise date '+%-I:%M:%S %p'
