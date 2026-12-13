#!/bin/bash
# B7460 part 5, second half: by file, which of the names that differ under public the page asks for.
# A search in the pair's tree by number (src, tools, the top's html) and in my two drawers. No draw; no page.
export GIT_NO_LAZY_FETCH=1
C=/dev/shm/c79
A=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
W=/home/user/workspace/VR-Poker/pipeline/mouth/trials
T0=$(date +%s.%N)
echo "asks_b7460.sh; clock $(TZ=America/Boise date '+%-I:%M:%S %p'); pair $A"
for PAT in 'portrait' 'assets/ui' '-head\.' 'head\.film|head\.rough|\.film\.glb|\.rough\.glb'; do
  echo "==== THE PAIR'S TREE (src, tools, *.html at the top), pattern: $PAT"
  git -C $C grep -n -I -i -E -e "$PAT" "$A" -- src tools '*.html' > /tmp/asks_b7460.tmp 2> /tmp/asks_b7460.err; e=$?
  echo "exit $e; hit lines $(wc -l < /tmp/asks_b7460.tmp); files $(cut -d: -f2 /tmp/asks_b7460.tmp | sort -u | wc -l); errors $(wc -l < /tmp/asks_b7460.err)"
  awk 'NR<=3' /tmp/asks_b7460.err
  echo "-- by file:"; cut -d: -f2 /tmp/asks_b7460.tmp | sort | uniq -c | sort -rn | awk 'NR<=25'
  echo "-- lines not in a test file (at most 45, each cut at 230):"; grep -v -E '\.test\.|/tests?/|__tests__' /tmp/asks_b7460.tmp | cut -d: -f2- | cut -c1-230 | awk 'NR<=45'
done
echo "==== MY TWO DRAWERS, pattern: portrait|assets/ui|/ui/"
grep -n -i -E 'portrait|assets/ui|/ui/' $W/b7419/sdraw_b7419.mjs $W/b7430/hdraw_b7430.mjs | cut -c1-230; echo "exit of the search $?"
rm -f /tmp/asks_b7460.tmp /tmp/asks_b7460.err
T1=$(date +%s.%N)
echo "seconds $(echo "$T1 - $T0" | bc -l | cut -c1-5)"
