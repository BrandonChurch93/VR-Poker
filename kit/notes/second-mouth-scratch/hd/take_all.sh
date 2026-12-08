#!/bin/bash
# SCRATCH: the laugh take F1.33 drawn tick by tick from the seat with painted heads, one (kind, tier) after another, never two at once
cd /tmp/wtJ
for kt in uw1:rough tx5:rough uw1:film tx5:film; do n=${kt%%:*}; t=${kt##*:}
  xvfb-run -a node /tmp/hd/take_stills.mjs --root /tmp/wtJ --tier $t --head /tmp/hd/${n}T.$t.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4611 --out /tmp/take/$n.$t --first 4 --last 236 --from 0 --to 232 2>&1 | tail -1 | cut -c1-200
  python3 /tmp/hd/take_row.py /tmp/take/$n.$t 1; TZ=America/Boise date '+%-I:%M:%S %p'
done
echo ALLDONE
