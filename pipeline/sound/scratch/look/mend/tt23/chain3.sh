#!/bin/sh
# The three rows of Test Talk 23, each drawn alone, one after another; each row's working folder is removed once its clip and record are copied (free disk).
cd /tmp/look/tt23; export VRPOKER_AGENT=sound_owner_ninth; D=/tmp/look/mend/tt23; S=/tmp/look/send/tt23
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
n=2
for r in "D2.79 Sal" "C5.05 Vince" "E4.09 Donnie"; do set -- $r
  echo "tt23-$1 begins $(now); free $(df -m /tmp | tail -1 | awk '{print $4}') MiB" >> $D/chain.times
  node tools/clip.mjs --take out/work/takes/line.$1.night.later.s1987.take.json --view eyes --tier rough --format 1280x720 --captions --name "tt23-$1" --attached --fresh > $D/tt23-$1.c.log 2>&1
  x=$?; echo "tt23-$1 ends $(now) exit $x" >> $D/chain.times
  if [ $x -eq 0 ]; then
    cp out/work/clips/tt23-$1.mp4 "$S/TT23 row $n - $1 $2.mp4"; cp out/work/clips/tt23-$1.mp4.record.json "$S/TT23 row $n - $1 $2.record.json"
    node pipeline/sound/mouthsound.mjs --record out/work/clips/tt23-$1.mp4.record.json --man $2 --audio public/audio/opus/voice/$1.ogg --audio-from-frame 0 > $D/tt23-$1.mouth.log 2>&1
    sh $D/every.sh out/work/clips/tt23-$1.mp4 0 $D/every-$1
    rm -rf out/work/clips/tt23-$1
  fi
  n=$((n+1))
done
echo done > $D/chain3.exit
