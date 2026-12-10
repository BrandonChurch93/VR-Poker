#!/bin/bash
# job 1137 (second builder; B5926 (2), a read): as job 1128, but the IN paths are put in as they stand at the commit named by env AT (default the tip bfa3d3fa). Reports /dev/shm/g/b21. What job 1128 said of itself follows.
# job 1128 (second builder; B5926 (2), a read): as the job named below, but a KEEP item may be "PATH@COMMIT": that path is then put in as it stood at that commit (git restore --source=COMMIT), not as mine. What that job said of itself follows.
# job 1121 (second builder; B5926 (2), a read): as job 1115, but a trial is "name=IN[,IN]!KEEP[,KEEP]" as in job 1119 (IN as on the tip bfa3d3fa, then KEEP put back as mine); the held stills are drawn by my copy ring_still_root_named_at_every_hook.mjs when env HELDTOOL names it; the blink is read with the cards stills of the same page state (env CARDS: a folder holding named.TIER.rest.png and wb.TIER.rest.png) by lid_page_rows_blink_of_a_trial_page.py. Reports /dev/shm/g/b17. What job 1115 said of itself follows.
# job 1115 (second builder; B5926 (2), a read): the HELD LOOK and the BLINK on my page /tmp/w/j2 (3ee7ed37), one tier, one drawer (env TIER, DR),
# one trial at a time: "name=none" (my page as it stands) or "name=/absolute/path/of/a/pushed/patch" laid by git apply and put back by
# git restore --source=3ee7ed37 --staged --worktree -- src config (the tree must then read 0 files differing).
# Drawn as the B5910 read drew them on the tip (rows_on_the_tip_parts_for_jobs_1096_and_1097.sh, parts held and cards): the held look by
# ring_still.mjs, head file then its marked counting copy; the blink by seat_pair (rough: my copy seat_pair_root_named_at_every_place.mjs).
# Read by the copies in readers_for_a_trial_page/ (lid_edge.py, lid_edge_lamp_left_out.py, lid_page_rows.py with --held and --blink).
# Stills /dev/shm/rr3/t11/NAME, reports /dev/shm/g/b15/NAME.*. No page file is mended; nothing is committed anywhere by this job.
M=/home/user/workspace/VR-Poker; D=$M/pipeline/heads/donnie/tripo; S=$D/second_builder; R=$S/readers_for_a_trial_page; G=/dev/shm/g/b21; W=/dev/shm/rr3/t11; L=$G/${JOBLOG:-job1137}.log; J=/tmp/w/j2; W9=/dev/shm/rr3/t9
DR=${DR:-ss}; TIER=${TIER:-rough}
mkdir -p $G $W
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
say() { echo "$* $(mt)" >> $L; }
ok() { f=$(free); [ "$f" -ge 2000 ] && return 0; say "$1 not drawn: $f MB, under 2,000 MB"; return 1; }
h=/dev/shm/t/w7.rough.glb; [ $TIER = film ] && h=/dev/shm/t/w7.film.glb; wb=$W9/wb.$TIER.glb
SEAT="--place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1280,720"
echo "start $(mt) free $(free) MB; drawer $DR; tier $TIER; page $(git -C $J rev-parse --short=8 HEAD), $(git -C $J status --short | wc -l) files differing; trials: $TRIALS" >> $L
[ "$(git -C $J rev-parse --short=8 HEAD)" = 3ee7ed37 ] || { say "page is not 3ee7ed37: nothing drawn"; exit 1; }
[ "$(git -C $J status --short | wc -l)" = 0 ] || { say "page differs before the first trial: nothing drawn"; exit 1; }
for tr in $TRIALS; do name=${tr%%=*}; spec=${tr#*=}; O=$W/$name; mkdir -p $O
  if [ "$spec" != none ]; then inp=$(echo "${spec%%!*}" | tr "," " "); keep=$(echo "${spec#*!}" | tr "," " ")
    git -C $J restore --source=${AT:-bfa3d3fa} --staged --worktree -- $inp >> $L 2>&1 || { say "$name: the paths were not put in; nothing drawn"; git -C $J restore --source=3ee7ed37 --staged --worktree -- src config >> $L 2>&1; continue; }
    kp=""; for k in $keep; do p=${k%%@*}; s=3ee7ed37; [ "$p" != "$k" ] && s=${k#*@}; kp="$kp $p"; git -C $J restore --source=$s --staged --worktree -- $p >> $L 2>&1 || say "$name: $p at $s was not put in"; done
    say "$name: in the page as at ${AT:-bfa3d3fa}: $inp; kept as mine: $keep; $(git -C $J status --short | wc -l) files differing; of the kept, differing from my page: $(git -C $J status --short -- $kp | wc -l)"
  else say "$name: my page as it stands; $(git -C $J status --short | wc -l) files differing"; fi
  cd $D; k=held.$TIER.26.$DR
  for pair in "n $h" "wb $wb"; do set -- $pair; ok $1.$k && { xvfb-run -a node ${HELDTOOL:-ring_still.mjs} --root $J --tier $TIER --head $2 --out $O/$1.$k.png $SEAT --fov 26.3 --drawer $DR --port 4634 > $O/$1.$k.log 2>&1 < /dev/null; say "$name $1.$k exit $?"; }; done
  tool=seat_pair.mjs; [ $TIER = rough ] && tool=$S/seat_pair_root_named_at_every_place.mjs; n=blink.$TIER.$DR
  ok $n && { xvfb-run -a node $tool --drawer $DR --root $J --tier $TIER --port 4631 --out $O/$n --heads named=$h,wb=$wb --eyes-at-rest --faces '{"blink":{"eyeBlinkLeft":1,"eyeBlinkRight":1}}' --fov 26.3 > $O/$n.log 2>&1 < /dev/null; say "$name $n exit $?"; }
  cd $R
  if [ -f $O/n.$k.png ] && [ -f $O/wb.$k.png ]; then
    for r in lid_edge lid_edge_lamp_left_out; do python3 -B $r.py $O/n.$k.png $O/wb.$k.png --mark-report $W9/wb.$TIER.json --step 1.3 --report $G/$name.$k.$r.json > $G/$name.$k.$r.txt 2>&1; say "$name $k $r exit $?"; done
  else say "$name: no held stills"; fi
  if [ -f $O/$n/named.$TIER.blink.png ] && [ -f $O/$n/wb.$TIER.blink.png ]; then
    python3 -B lid_page_rows_blink_of_a_trial_page.py --tier $TIER --mark-report $W9/wb.$TIER.json --cards $CARDS/named.$TIER.rest.png,$CARDS/wb.$TIER.rest.png --blink $O/$n/named.$TIER.blink.png,$O/$n/wb.$TIER.blink.png --out $G/$name.pagerows.$TIER.$DR.json > $G/$name.pagerows.$TIER.$DR.txt 2>&1; say "$name pagerows (blink) exit $?"
  else say "$name: no blink stills"; fi
  [ "$spec" != none ] && git -C $J restore --source=3ee7ed37 --staged --worktree -- src config >> $L 2>&1
  say "$name: put back; $(git -C $J status --short | wc -l) files differing"
done
rm -rf $D/__pycache__ $S/__pycache__ $R/__pycache__
say "trees: j2 $(cd $J && git status --short | wc -l) main-tracked $(cd $M && git status --short -uno | wc -l) files differing; free $(free) MB; done"
