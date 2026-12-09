#!/bin/sh
# Row 1b of Test Talk 23 (the lead's B1999): the page's own keys.offer of seed 3, nobody playing on, B12.06 said; drawn alone after rows 2 to 4.
cd /tmp/look/tt23; export VRPOKER_AGENT=sound_owner_ninth; D=/tmp/look/mend/tt23; S=/tmp/look/send/tt23
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
until [ -f $D/chain3.exit ]; do sleep 5; done
N=tt23-B12.05-B12.06-B12.07; T=out/work/takes/keys.offer.s3.take.json
echo "$N begins $(now); free $(df -m /tmp | tail -1 | awk '{print $4}') MiB" >> $D/chain.times
node tools/clip.mjs --take $T --from 70 --seconds 11.4 --view eyes --tier rough --format 1280x720 --captions --name $N --attached --fresh > $D/$N.c.log 2>&1
x=$?; echo "$N ends $(now) exit $x" >> $D/chain.times
if [ $x -eq 0 ]; then
  B="$S/TT23 row 1b - seed 3 nobody plays on B12.05 B12.06 B12.07"
  cp out/work/clips/$N.mp4 "$B.mp4"; cp out/work/clips/$N.mp4.record.json "$B.record.json"
  sh $D/every.sh out/work/clips/$N.mp4 70 $D/every-1b
  rm -rf out/work/clips/$N
  node /home/user/workspace/VR-Poker/pipeline/sound/gapread.mjs --clip out/work/clips/$N.mp4 --take $T --after B12.05 --before B12.06 --out $D/gap-1b-a.json > $D/gap-1b-a.log 2>&1; echo "gap a exit $? $(now)" >> $D/chain.times
  node /home/user/workspace/VR-Poker/pipeline/sound/gapread.mjs --clip out/work/clips/$N.mp4 --take $T --after B12.06 --before B12.07 --out $D/gap-1b-b.json > $D/gap-1b-b.log 2>&1; echo "gap b exit $? $(now)" >> $D/chain.times
fi
echo done > $D/chain4.exit
