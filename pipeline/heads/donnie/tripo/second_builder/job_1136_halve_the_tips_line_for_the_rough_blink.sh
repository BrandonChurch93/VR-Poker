#!/bin/bash
# job 1136 (second builder; B5926 (2), a read): halves the tip's own line (git rev-list --first-parent, 2e3f4fe7 to
# bfa3d3fa) for the rough blink's ball px showing on swiftshader. Known ends, MEASURED before this job with my two light
# files kept as mine: my page 1, 0; the tip's src and config 2, 1. At each step all of src and config are put in my
# scratch page as at the middle commit, src/world/lights.ts and config/look.json kept as mine; the cards stills are
# drawn first (the blink reading needs them), then the held look and the blink; read by the copies of the readers.
# The halving goes by the FIRST eye's px (2 or more: as the tip; under 2: as my page); both eyes' px are written at
# every place. A page that does not load: the next older commit is taken (at most 3 times), else the job stops and
# says so. It assumes ONE place on the line where the first eye's px changes. It changes no file but in the scratch
# page and puts the page back after each draw. Nothing is committed anywhere by it.
M=/home/user/workspace/VR-Poker; S=$M/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b21; L=$G/job1136.halving.log; mkdir -p $G
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
say() { echo "$* $(mt)" >> $L; }
K='src/world/lights.ts,config/look.json'
timeout 300 git -C $M rev-list --first-parent bfa3d3fa | head -448 > $G/line.txt
[ "$(sed -n 448p $G/line.txt | cut -c1-8)" = 2e3f4fe7 ] || { say "line 448 is not 2e3f4fe7: stop"; exit 1; }
bad=1; good=448; say "start: place 1 = bfa3d3fa (2, 1), place 448 = 2e3f4fe7 (my page reads 1, 0); $(wc -l < $G/line.txt) places"
draw() { # $1 place; sets c to the blink's two px or empty
  h=$(sed -n ${1}p $G/line.txt | cut -c1-9); n=bl_${1}_$h; c=""
  AT=$h DR=ss TIERS=rough TRIALS="$n=src,config!$K" JOBLOG=job1136 bash $S/job_1130_a_page_of_the_tips_line_at_a_named_commit.sh
  [ -f /dev/shm/rr3/t10/$n/cards.rough.ss/wb.rough.rest.png ] && AT=$h DR=ss TIER=rough CARDS=/dev/shm/rr3/t10/$n/cards.rough.ss TRIALS="$n=src,config!$K" JOBLOG=job1136 bash $S/job_1137_held_look_and_blink_a_page_of_the_tips_line_at_a_named_commit.sh
  c=$(grep '^{"tier"' $G/$n.pagerows.rough.ss.txt 2>/dev/null | grep -o '"blink": \[[0-9, ]*\]' | sed 's/.*\[\(.*\)\]/\1/')
  rm -rf /dev/shm/rr3/t10/$n /dev/shm/rr3/t11/$n
}
while [ $((good-bad)) -gt 1 ]; do mid=$(((bad+good)/2)); t=0
  while :; do draw $mid; [ -n "$c" ] && break; say "place $mid ${h}: no blink reading (the page does not load, or the reader gave none)"; t=$((t+1)); mid=$((mid+1))
    if [ $t -ge 3 ] || [ $mid -ge $good ]; then say "stop: no reading near the middle; the first eye's px changes between place $bad and place $good"; exit 0; fi; done
  first=$(echo "$c" | cut -d, -f1 | tr -d " ")
  if [ "$first" -ge 2 ]; then bad=$mid; w="as the tip"; else good=$mid; w="as my page"; fi
  say "place $mid ${h}: blink $c; first eye $first, $w; now between place $bad and place $good"
done
say "done: the first eye's px changes from place $good $(sed -n ${good}p $G/line.txt | cut -c1-9) (under 2) to place $bad $(sed -n ${bad}p $G/line.txt | cut -c1-9) (2 or more)"
