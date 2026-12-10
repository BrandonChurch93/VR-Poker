#!/bin/bash
# job 1131 (second builder; B5926 (2), a read): halves the tip's own line (git rev-list --first-parent, 2e3f4fe7 to
# bfa3d3fa) for the cards look's far-eye LOWER edge on film, gl. Known ends, MEASURED before this job with my two light
# files kept as mine: my page 1.0 (bar: under 1.3); the tip's src and config 1.5. At each step all of src and config are
# put in my scratch page as at the middle commit, src/world/lights.ts and config/look.json kept as mine, one draw, read
# by the copies of the readers. A page that does not load is drawn once more with nothing kept; if that does not load
# either, the next older commit is taken (at most 3 times), else the job stops and says so. It assumes ONE place on the
# line where the edge changes; if there are more, it finds one of them. It changes no file but in the scratch page and
# puts the page back after each draw. Nothing is committed anywhere by it.
M=/home/user/workspace/VR-Poker; S=$M/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b18; L=$G/job1131.halving.log; mkdir -p $G
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
say() { echo "$* $(mt)" >> $L; }
K='src/world/lights.ts,config/look.json'
timeout 300 git -C $M rev-list --first-parent bfa3d3fa | head -448 > $G/line.txt
[ "$(sed -n 448p $G/line.txt | cut -c1-8)" = 2e3f4fe7 ] || { say "line 448 is not 2e3f4fe7: stop"; exit 1; }
bad=1; good=448; say "start: place 1 = bfa3d3fa (1.5), place 448 = 2e3f4fe7 (my page reads 1.0); $(wc -l < $G/line.txt) places"
cell() { python3 -B $S/cards_cells_of_the_trial_pages_on_a_named_drawer.py --reports $G --drawer gl 2>/dev/null | grep "^$1 " | grep film | sed 's/.*far \[\([^]]*\)\].*/\1/'; rm -rf $S/__pycache__; }
draw() { # $1 place; sets c to the cells or empty
  h=$(sed -n ${1}p $G/line.txt | cut -c1-9); n=at_${1}_$h; c=""
  AT=$h DR=gl TIERS=film TRIALS="$n=src,config!$K" JOBLOG=job1131 bash $S/job_1130_a_page_of_the_tips_line_at_a_named_commit.sh; c=$(cell $n); kept=light
  [ -z "$c" ] && { n=whole_${1}_$h; AT=$h DR=gl TIERS=film TRIALS="$n=src,config!-" JOBLOG=job1131 bash $S/job_1130_a_page_of_the_tips_line_at_a_named_commit.sh; c=$(cell $n); kept=nothing; }
  rm -rf /dev/shm/rr3/t10/at_${1}_$h /dev/shm/rr3/t10/whole_${1}_$h
}
while [ $((good-bad)) -gt 1 ]; do mid=$(((bad+good)/2)); t=0
  while :; do draw $mid; [ -n "$c" ] && break; say "place $mid ${h}: the page does not load (light kept, and nothing kept)"; t=$((t+1)); mid=$((mid+1))
    if [ $t -ge 3 ] || [ $mid -ge $good ]; then say "stop: no page loads near the middle; the edge changes between place $bad and place $good"; exit 0; fi; done
  lower=$(echo "$c" | cut -d, -f3 | tr -d " ")
  if [ "$(echo "$lower" | awk '{print ($1<1.3)?"in":"over"}')" = in ]; then good=$mid; w="inside the bar: as my page"; else bad=$mid; w="over the bar: as the tip"; fi
  say "place $mid $h (kept: $kept): far eye $c; lower edge $lower, $w; now between place $bad and place $good"
done
say "done: the lower edge changes from place $good $(sed -n ${good}p $G/line.txt | cut -c1-9) (inside) to place $bad $(sed -n ${bad}p $G/line.txt | cut -c1-9) (over)"
