#!/bin/bash
# job 1130 (second builder; B5926 (2), a read): as job 1127, but the IN paths are put in as they stand at the commit named by env AT (default the tip bfa3d3fa); a KEEP spec "-" keeps nothing as mine. Reports /dev/shm/g/b18. What job 1127 said of itself follows.
# job 1127 (second builder; B5926 (2), a read): as the job named below, but a KEEP item may be "PATH@COMMIT": that path is then put in as it stood at that commit (git restore --source=COMMIT), not as mine. What that job said of itself follows.
# job 1119 (second builder; B5926 (2), a read): as job 1114, but a trial is "name=IN[,IN]!KEEP[,KEEP]": the IN paths are put in my page as they stand on the tip bfa3d3fa (git restore --source=bfa3d3fa --staged --worktree) and then the KEEP paths are put back as mine (git restore --source=3ee7ed37). Reports /dev/shm/g/b16. What job 1114 said of itself follows.
# job 1114 (second builder; B5926 (2)): as job 1110, but a trial is "name=none" or "name=/absolute/path/of/a/patch" (a pushed patch file, made by patch_with_chosen_hunks.py from one commit of the line of the tip), laid by git apply. Reports go to /dev/shm/g/b14. What job 1110 said of itself follows.
# job 1110 (second builder; B5926 (2)): the cards look on my page /tmp/w/j2 (3ee7ed37) on a NAMED DRAWER (env DR: gl or ss), one trial at a time.
# A trial is "name=none" (my page as it stands) or "name=HASH:PATH[,PATH]" (the lines of that commit of the tip's line in those paths, laid by git apply,
# put back by git restore --source=3ee7ed37 --staged --worktree -- src config; the tree must then read 0 files differing).
# Drawn with the standing pair and its marked counting copy (rough by my copy seat_pair_root_named_at_every_place.mjs, film by seat_pair.mjs),
# then read by the copies in readers_for_a_trial_page/ (they keep what differed in the report). Stills /dev/shm/rr3/t10/NAME/cards.TIER.DR,
# reports /dev/shm/g/b13/NAME.pagerows.DR.json and NAME.cards.TIER.DR.lamp_left_out.json. No page file is mended; nothing is committed anywhere by this job.
M=/home/user/workspace/VR-Poker; D=$M/pipeline/heads/donnie/tripo; S=$D/second_builder; R=$S/readers_for_a_trial_page; G=/dev/shm/g/b18; W=/dev/shm/rr3/t10; L=$G/${JOBLOG:-job1130}.log; J=/tmp/w/j2; W9=/dev/shm/rr3/t9
DR=${DR:-gl}; TIERS=${TIERS:-rough film}
mkdir -p $G $W
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
say() { echo "$* $(mt)" >> $L; }
ok() { f=$(free); [ "$f" -ge 2000 ] && return 0; say "$1 not drawn: $f MB, under 2,000 MB"; return 1; }
RO=/dev/shm/t/w7.rough.glb; FI=/dev/shm/t/w7.film.glb
echo "start $(mt) free $(free) MB; drawer $DR; tiers $TIERS; page $(git -C $J rev-parse --short=8 HEAD), $(git -C $J status --short | wc -l) files differing; trials: $TRIALS" >> $L
[ "$(git -C $J rev-parse --short=8 HEAD)" = 3ee7ed37 ] || { say "page is not 3ee7ed37: nothing drawn"; exit 1; }
[ "$(git -C $J status --short | wc -l)" = 0 ] || { say "page differs before the first trial: nothing drawn"; exit 1; }
for tr in $TRIALS; do name=${tr%%=*}; spec=${tr#*=}
  if [ "$spec" != none ]; then inp=$(echo "${spec%%!*}" | tr "," " "); keep=$(echo "${spec#*!}" | tr "," " "); [ "$keep" = "-" ] && keep=""
    git -C $J restore --source=${AT:-bfa3d3fa} --staged --worktree -- $inp >> $L 2>&1 || { say "$name: the paths were not put in; nothing drawn"; git -C $J restore --source=3ee7ed37 --staged --worktree -- src config >> $L 2>&1; continue; }
    kp=""; for k in $keep; do p=${k%%@*}; s=3ee7ed37; [ "$p" != "$k" ] && s=${k#*@}; kp="$kp $p"; git -C $J restore --source=$s --staged --worktree -- $p >> $L 2>&1 || say "$name: $p at $s was not put in"; done
    say "$name: in the page as at ${AT:-bfa3d3fa}: $inp; kept as mine: $keep; $(git -C $J status --short | wc -l) files differing; of the kept, differing from my page: $(git -C $J status --short -- $kp | wc -l)"
  else say "$name: my page as it stands; $(git -C $J status --short | wc -l) files differing"; fi
  for tier in $TIERS; do h=$RO; [ $tier = film ] && h=$FI
    n=$name/cards.$tier.$DR; mkdir -p $W/$name; cd $D
    ok $n && { tool=seat_pair.mjs; [ $tier = rough ] && tool=$S/seat_pair_root_named_at_every_place.mjs; xvfb-run -a node $tool --drawer $DR --root $J --tier $tier --port 4631 --out $W/$n --heads named=$h,wb=$W9/wb.$tier.glb --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $W/$name/cards.$tier.$DR.log 2>&1 < /dev/null; say "$n exit $?"; }
    cd $R; [ -f $W/$n/named.$tier.rest.png ] && [ -f $W/$n/wb.$tier.rest.png ] || { say "$name $tier: no stills"; continue; }
    python3 -B lid_page_rows.py --tier $tier --mark-report $W9/wb.$tier.json --cards $W/$n/named.$tier.rest.png,$W/$n/wb.$tier.rest.png --out $G/$name.pagerows.$DR.json > $G/$name.pagerows.$tier.$DR.txt 2>&1; a=$?
    python3 -B lid_edge_lamp_left_out.py $W/$n/named.$tier.rest.png $W/$n/wb.$tier.rest.png --mark-report $W9/wb.$tier.json --step 1.3 --report $G/$name.cards.$tier.$DR.lamp_left_out.json > $G/$name.cards.$tier.$DR.lamp_left_out.txt 2>&1
    say "$name $tier: pagerows exit $a, lamp reader exit $?"
  done
  [ "$spec" != none ] && git -C $J restore --source=3ee7ed37 --staged --worktree -- src config >> $L 2>&1
  say "$name: put back; $(git -C $J status --short | wc -l) files differing"
done
rm -rf $D/__pycache__ $S/__pycache__ $R/__pycache__
say "trees: j2 $(cd $J && git status --short | wc -l) main-tracked $(cd $M && git status --short -uno | wc -l) files differing; free $(free) MB; done"
