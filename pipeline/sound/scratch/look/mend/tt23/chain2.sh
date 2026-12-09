#!/bin/sh
# The three rows, after the first chain has ended (its row draws fail on a length that is not whole frames: my fault). Each alone.
cd /tmp/look/tt23; export VRPOKER_AGENT=sound_owner_ninth; D=/tmp/look/mend/tt23
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
until [ -f $D/chain.exit ]; do sleep 2; done
for r in D2.79 C5.05 E4.09; do
  echo "tt23-$r begins $(now)" >> $D/chain.times
  node tools/clip.mjs --take out/work/takes/line.$r.night.later.s1987.take.json --view eyes --tier rough --format 1280x720 --captions --name "tt23-$r" --attached --fresh > $D/tt23-$r.b.log 2>&1
  echo "tt23-$r ends $(now) exit $?" >> $D/chain.times
done
echo done > $D/chain2.exit
