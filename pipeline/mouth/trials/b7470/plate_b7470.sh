#!/bin/bash
# B7470 6 (ii): by file on the pair, by number. Where the still is made, where the words' plate with a face is
# drawn, and what switches the words off. One search a pattern. No page; no draw; nothing written but the print.
export GIT_NO_LAZY_FETCH=1
C=/dev/shm/c79
A=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
T0=$(date +%s.%N)
echo "plate_b7470.sh; clock $(TZ=America/Boise date '+%-I:%M:%S %p'); pair $A"
show() { # title, pattern, paths...
  local title="$1" pat="$2"; shift 2
  echo "==== $title; pattern: $pat"
  git -C $C grep -n -I -E -e "$pat" "$A" -- "$@" > /tmp/plate_b7470.tmp 2> /tmp/plate_b7470.err; local e=$?
  echo "exit of the search $e; hit lines $(wc -l < /tmp/plate_b7470.tmp); files $(cut -d: -f2 /tmp/plate_b7470.tmp | sort -u | wc -l); error lines $(wc -l < /tmp/plate_b7470.err)"
  awk 'NR<=2' /tmp/plate_b7470.err
  echo "-- by file (at most 20):"; cut -d: -f2 /tmp/plate_b7470.tmp | sort | uniq -c | sort -rn | awk 'NR<=20'
  echo "-- lines, tests left out (at most 40, each cut at 260):"; grep -v -E '\.test\.|/tests?/' /tmp/plate_b7470.tmp | cut -d: -f2- | cut -c1-260 | awk 'NR<=40'
}
show "1 the page lib: how the page is opened" 'query|mode|goto\(|searchParams|tier' tools/lib/page.mjs
show "2 the still: where it is made" 'still\(|still:|"eyes"|eyes' src/capture/api.ts
show "3 the still elsewhere under src/capture and src/core" 'still = |const still|function still|still\(kind|still\(which|"eyes"' src/capture src/core
show "4 the plate with a face: who draws it" 'captionCard|buildWords|registerPortraitLoader|setFace\(|faceOf\(|face:' src
show "5 the words in words3d.ts: what shows or hides them" 'visible|caption|captions|mode|film|hidden|layers|speaker|showCaption|showWords' src/ui/words3d.ts
show "6 a take's words: are captions part of a take's frame" 'caption' src/capture src/core/api.ts src/main.ts src/core/take.ts src/core/stage.ts
rm -f /tmp/plate_b7470.tmp /tmp/plate_b7470.err
T1=$(date +%s.%N)
echo "seconds $(echo "$T1 - $T0" | bc -l | cut -c1-5)"
