#!/usr/bin/env bash
# filmkind.sh <name>...: film tier only (rough bytes are another kind's), seat and front stills, mo2's dark measure, record check.
cd /tmp; (for n in "$@"; do [ -f /tmp/hd/$n.film.glb ] || bash /tmp/don/build2s.sh $n film /tmp/don/t16/$n.fit.json & done; wait)
cd /tmp/hd
for n in "$@"; do
  [ -f stS/${n}_film_laugh.png ] || bash still.sh /tmp/hd/stS $n film laugh >/dev/null 2>&1; python3 dark_mo2.py stS/${n}_film_laugh.png 617,475,937,693 "$n film seat" | cut -c1-90
  bash still_front.sh /tmp/hd/stS $n film laugh >/dev/null 2>&1; python3 dark_mo2.py stS/${n}_film_laugh_front.png 670,453,990,671 "$n film front" | cut -c1-90
  python3 tongue_edge_rows.py stS/${n}_film_laugh.png 617,475,937,693 2>&1 | tail -2 | cut -c1-200
done
python3 - "$@" <<P
import json,glob,sys
for n in sys.argv[1:]:
    bad=[f for f in glob.glob(f'/tmp/hd/stS/{n}_*_laugh*.png.record.json') if json.load(open(f)).get('pageErrors')!=[] or not str(json.load(open(f)).get('checkout')).startswith("{'commit': '4afd7ee6e")]
    print(n,'records with a page error or another checkout:', bad)
P
TZ=America/Boise date '+%-I:%M:%S %p'
