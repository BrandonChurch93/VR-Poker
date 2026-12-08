#!/bin/bash
# turnread.sh <label> <film.glb> <rough.glb> <weights file> <seat's degrees> <turn or -> [<lines prefix>]: lowstrip.py on both tiers and both cameras (with --turn if given:
# no fit), then rowforms.py's first row: width share, height share; and the tops over the crest. B4003 (a) / B4002.
L=$1; W="$(cat $4)"; E=$5; T=$6
for t in film rough; do g=$2; [ $t = rough ] && g=$3; for e in 0 $E; do
  if [ "$T" = "-" ]; then python3 /tmp/mi/lowstrip.py $g "$W" --step 0.25 --to 0.25 --elev $e --lines /tmp/mi/row/lines.$L.$t.e$e.txt > /tmp/mi/row/lowstrip.$L.$t.e$e.txt 2>&1
  else python3 /tmp/mi/lowstrip.py $g "$W" --step 0.25 --to 0.25 --elev $e --turn $T --lines /tmp/mi/row/lines.$L.$t.e$e.txt > /tmp/mi/row/lowstrip.$L.$t.e$e.txt 2>&1; fi
  echo "$L $t e$e: $(python3 /tmp/mi/rowforms.py /tmp/mi/row/lines.$L.$t.e$e.txt | sed -n 2p | sed 's/^  even 0 mm: //; s/ both met//; s/ width met//') | $(grep 'lower tops against' /tmp/mi/row/lowstrip.$L.$t.e$e.txt | sed 's/.*mm): //; s/ (plus.*//')"
done; done
