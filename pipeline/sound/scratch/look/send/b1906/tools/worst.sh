#!/bin/sh
# B1906 (3): the worst row of each man drawn whole at 1280x720, rough tier, 26.3 degrees upright on his mouth, on the scratch of merge 31; then one sheet of 36 frames each. One draw at a time, alone.
cd /tmp/look/heads31
export VRPOKER_AGENT=sound_owner_ninth
D=/tmp/look/mend/b1906; S=/tmp/look/send/b1906
one() { # man row aim
  TZ=America/Boise date "+$1 $2 begins %-I:%M:%S %p MT" >> $D/worst.times
  CLIP21_CAM="{\"place\":[0,1.25,0.898],\"aim\":$3,\"fov\":26.3}" node tools/_scratch_clip21.mjs --take out/work/takes/line.$2.night.later.s1987.take.json --tier rough --format 1280x720 --captions --name b1906w-$2 --attached > $D/logs/worst-$2.log 2>&1
  echo "$1 $2 draw exit $?" >> $D/worst.times
  cp out/work/clips/b1906w-$2.mp4 "$S/$2 $1 whole row.mp4"; cp out/work/clips/b1906w-$2.mp4.record.json "$S/$2 $1 whole row.record.json"
  node pipeline/sound/mouthsound.mjs --record out/work/clips/b1906w-$2.mp4.record.json --man $1 --audio public/audio/opus/voice/$2.ogg --audio-from-frame 0 > $D/logs/worst-$2.mouth.log 2>&1
  node $S/tools/sheet36.mjs /tmp/look/heads31 out/work/clips/b1906w-$2.mp4 out/work/clips/b1906w-$2.mp4.record.json $1 $2 public/audio/opus/voice/$2.ogg "$S/$2 $1 sheet of 36.jpg" > $D/logs/worst-$2.sheet.log 2>&1
  echo "$1 $2 sheet exit $?" >> $D/worst.times
  TZ=America/Boise date "+$1 $2 ends %-I:%M:%S %p MT" >> $D/worst.times
}
one Sal "$1" '[0.039,1.192,-0.859]'
one Vince "$2" '[-0.839,1.292,-0.016]'
one Donnie "$3" '[0.871,1.261,0.012]'
echo done > $D/worst.exit
