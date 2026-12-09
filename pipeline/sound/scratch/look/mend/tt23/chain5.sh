#!/bin/sh
# The lead's B2015 (4): rows A10.23, A7.12 (Sal), D1.106 (Vince), C10.11 (Donnie) on the faces' 7d6df7bd6 merged into Test Talk 23's scratch; each drawn alone after row 1b.
cd /tmp/look/tt23; export VRPOKER_AGENT=sound_owner_ninth; D=/tmp/look/mend/tt23; S=/tmp/look/send/tt23
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
until [ -f $D/chain4.exit ]; do sleep 5; done
until [ -z "$(pgrep -x git)" ]; do sleep 2; done
git -c gc.auto=0 merge --no-ff 7d6df7bd6f2e028c4dbeb71ffc2b2d8172ca8b2c -m "SCRATCH, never pushed: the faces' 7d6df7bd6 merged into Test Talk 23's scratch (the lead's B2015 (4))" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" > $D/merge5.log 2>&1; echo "merge5 exit $? $(now) $(git rev-parse HEAD)" >> $D/chain.times
git status --short | head -5 >> $D/merge5.log
npx tsc --noEmit -p . > $D/tsc5.log 2>&1; echo "tsc5 exit $? $(now)" >> $D/chain.times
n=5
for r in "A10.23 Sal 60" "A7.12 Sal 58" "D1.106 Vince 80" "C10.11 Donnie 150"; do set -- $r
  node tools/_scratch_take_line.mjs $1 $3 > $D/take5-$1.log 2>&1; echo "take5 $1 exit $? $(now)" >> $D/chain.times
  echo "tt23m-$1 begins $(now); free $(df -m /tmp | tail -1 | awk '{print $4}') MiB" >> $D/chain.times
  node tools/clip.mjs --take out/work/takes/line.$1.night.later.s1987.take.json --view eyes --tier rough --format 1280x720 --captions --name "tt23m-$1" --attached --fresh > $D/tt23m-$1.c.log 2>&1
  x=$?; echo "tt23m-$1 ends $(now) exit $x" >> $D/chain.times
  if [ $x -eq 0 ]; then
    cp out/work/clips/tt23m-$1.mp4 "$S/TT23 row $n - $1 $2 on the faces 7d6df7bd6.mp4"; cp out/work/clips/tt23m-$1.mp4.record.json "$S/TT23 row $n - $1 $2 on the faces 7d6df7bd6.record.json"
    node pipeline/sound/mouthsound.mjs --record out/work/clips/tt23m-$1.mp4.record.json --man $2 --audio public/audio/opus/voice/$1.ogg --audio-from-frame 0 > $D/tt23m-$1.mouth.log 2>&1
    sh $D/every.sh out/work/clips/tt23m-$1.mp4 0 $D/everym-$1
    rm -rf out/work/clips/tt23m-$1
  fi
  n=$((n+1))
done
echo done > $D/chain5.exit
