#!/bin/bash
# B7479 part 4: by file. ONE search script on the pair by number and in my own kept prints. No page; no still.
export GIT_NO_LAZY_FETCH=1
C=/dev/shm/c79
A=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
W=/home/user/workspace/VR-Poker/pipeline/mouth/trials
T0=$(date +%s.%N)
echo "find_b7479.sh; clock $(TZ=America/Boise date '+%-I:%M:%S %p'); pair $A"
show() { local title="$1" pat="$2" cap="$3"; shift 3
  echo "==== $title; pattern: $pat"
  git -C $C grep -n -I -E -e "$pat" "$A" -- "$@" > /tmp/find_b7479.tmp 2> /tmp/find_b7479.err; local e=$?
  echo "exit of the search $e; hit lines $(wc -l < /tmp/find_b7479.tmp); files $(cut -d: -f2 /tmp/find_b7479.tmp | sort -u | wc -l); error lines $(wc -l < /tmp/find_b7479.err)"
  awk 'NR<=2' /tmp/find_b7479.err
  echo "-- lines, tests and .md left out (at most $cap, each cut at 250):"; grep -v -E '\.test\.|/tests?/|\.md:' /tmp/find_b7479.tmp | cut -d: -f2- | cut -c1-250 | awk -v c="$cap" 'NR<=c'
}
show "1 captionsForView and cameraSeatView: made and called" 'captionsForView|cameraSeatView|seatView' 30 src
show "2 where a caption gets its place" 'place: |\.place\b|placeCaption|captionPlace|heldDegrees|placeOf\(' 40 src/ui/system.ts src/ui/placer.ts src/capture/views.ts
show "3 the clock: ticks a second, ticks a frame" 'ticksPerSecond|tickHz|ticksPerFrame|"ticks"|stepsPerSecond|"fps"|"hz"' 25 src/core src/capture config/showcase.json
show "4 how a caption begins and ends" 'captions\.push|captions: \[|captions = |lingerTicks|holdTicks|caption.*(until|ends|from|since)' 40 src/ui/system.ts src/talk src/core/world.ts
show "5 the row C6.21 in the night's files" 'C6\.21' 30 src/talk src/core config script src/capture
echo "==== 6 MY KEPT PRINTS: keys of print_rough.json and the lines of words"
for f in /dev/shm/mi/b7419/draw/print_rough.json /dev/shm/mi/b7430/draw/print_rough.json; do
  echo "-- $f: $(wc -c < $f) bytes"
  tr ',' '\n' < $f | grep -n -i -E '"(tick|worldTick|frame|index|ticks|line|row|action|speaker|said|words|loaded|path|answered|sha256|lineId|since|actionSince|talk|speaking|voice)"' | cut -c1-200 | awk 'NR<=70'
done
rm -f /tmp/find_b7479.tmp /tmp/find_b7479.err
T1=$(date +%s.%N)
echo "seconds $(echo "$T1 - $T0" | bc -l | cut -c1-5)"
