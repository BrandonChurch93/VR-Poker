#!/usr/bin/env bash
# kind.sh <name> [views: seat|both]: both tiers built at once by the scratch tool from /tmp/don/t16/<name>.fit.json, stills drawn, mo2's dark measure and the top-edge count told.
n=$1; v=${2:-seat}; cd /tmp
(bash /tmp/don/build2s.sh $n rough /tmp/don/t16/$n.fit.json & bash /tmp/don/build2s.sh $n film /tmp/don/t16/$n.fit.json & wait)
cd /tmp/hd
for t in rough film; do
  bash /tmp/hd/still.sh /tmp/hd/stS $n $t laugh >/dev/null 2>&1; python3 dark_mo2.py stS/${n}_${t}_laugh.png 617,475,937,693 "$n $t seat" | cut -c1-200
  if [ $v = both ]; then bash /tmp/hd/still_front.sh /tmp/hd/stS $n $t laugh >/dev/null 2>&1; python3 dark_mo2.py stS/${n}_${t}_laugh_front.png 670,453,990,671 "$n $t front" | cut -c1-200; fi
done
python3 - <<P
import json,glob
bad=[f for f in glob.glob('/tmp/hd/stS/${n}_*_laugh*.png.record.json') if json.load(open(f)).get('pageErrors')!=[] or not str(json.load(open(f)).get('checkout')).startswith("{'commit': '4afd7ee6e")]
print('records with a page error or another checkout:', bad)
P
TZ=America/Boise date '+%-I:%M:%S %p'
