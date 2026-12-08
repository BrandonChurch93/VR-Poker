#!/bin/sh
# Test Talk 24 (the lead's B2638 (7), B2728 (3), B2749 (1)): each new row said alone by the take's `line` at tick 0 of
# night.later, seed 1987, from the seat, rough, 1280x720, captions. Run in the clone while it stands on the scratch merge.
# usage: sh chain.sh  (rows and ticks from rows.txt: "<row> <ticks>" a line). One draw at a time.
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
D=/tmp/look/mend/tt24; K=$D/keep
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
free() { df -m /home/user | tail -1 | awk '{print $4}'; }
rm -f $D/chain.exit
echo "chain begins $(now) on $(git rev-parse HEAD); free $(free) MiB" >> $D/chain.times
while read row ticks; do
  [ -n "$row" ] || continue
  [ -f $K/$row/clip.mp4 ] && continue
  [ -f $D/stop ] && { echo "stopped by the stop file $(now)" >> $D/chain.times; echo stopped > $D/chain.exit; exit 0; }
  f=$(free); [ "$f" -ge 5300 ] || { echo "$row NOT DRAWN: free $f MiB under 5300 $(now)" >> $D/chain.times; echo disk > $D/chain.exit; exit 1; }
  node tools/_scratch_take_line.mjs $row $ticks > $D/take.$row.log 2>&1; x=$?
  T=out/work/takes/line.$row.night.later.s1987.take.json
  echo "$row take exit $x $(now) ticks $ticks" >> $D/chain.times
  [ $x -eq 0 ] || { echo failed > $D/chain.exit; exit 1; }
  N=tt24-$row
  echo "$row clip begins $(now); free $(free) MiB" >> $D/chain.times
  node tools/clip.mjs --take $T --view eyes --tier rough --format 1280x720 --captions --name $N --attached --fresh > $D/$N.c.log 2>&1; x=$?
  echo "$row clip ends $(now) exit $x; free $(free) MiB" >> $D/chain.times
  [ $x -eq 0 ] || { echo failed > $D/chain.exit; exit 1; }
  mkdir -p $K/$row
  cp out/work/clips/$N/sound.wav $K/$row/sound.wav && cp out/work/clips/$N/clip.state.json $K/$row/ 2>/dev/null
  cp $T $K/$row/take.json; cp out/work/clips/$N.mp4.record.json $K/$row/clip.record.json; cp out/work/clips/$N.mp4 $K/$row/clip.mp4
  [ -s $K/$row/sound.wav ] && [ -s $K/$row/clip.mp4 ] && rm -rf out/work/clips/$N
done < $D/${ROWS:-rows.txt}
echo "chain ends $(now); free $(free) MiB" >> $D/chain.times
echo done > $D/chain.exit
