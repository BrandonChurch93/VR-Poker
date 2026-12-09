#!/bin/sh
# Test Talk 23: four rows, each drawn alone, one after another. Times by the clock into chain.times.
cd /tmp/look/tt23; export VRPOKER_AGENT=sound_owner_ninth; D=/tmp/look/mend/tt23
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
draw() { # name take from seconds
  echo "$1 begins $(now)" >> $D/chain.times
  node tools/clip.mjs --take "$2" --from $3 --seconds $4 --view eyes --tier rough --format 1280x720 --captions --name "$1" --attached --fresh > $D/$1.log 2>&1
  echo "$1 ends $(now) exit $?" >> $D/chain.times
}
draw tt23-B12.05-B12.07 out/work/takes/scratch.keys.offer.auto.s3.take.json 70 7.1
for r in "D2.79 338" "C5.05 132" "E4.09 352"; do set -- $r
  node tools/_scratch_take_line.mjs $1 $2 > $D/take-$1.log 2>&1; echo "take $1 exit $? $(now)" >> $D/chain.times
  draw tt23-$1 out/work/takes/line.$1.night.later.s1987.take.json 0 $(node -e "console.log(($2/2/30).toFixed(4))")
done
echo done > $D/chain.exit
