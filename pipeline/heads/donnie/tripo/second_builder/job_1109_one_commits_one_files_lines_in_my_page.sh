#!/bin/bash
# job 1109 (second builder; B5926 (2)): as job 1108, but a trial is "name=HASH:PATH[,PATH]": only the named paths of that commit are laid (git diff HASH^ HASH -- PATHS). What job 1108 said of itself follows.
# job 1108 (second builder; B5926 (2)): as job 1104, but a trial names ONE COMMIT of the tip's line: "name=HASH". The part of that commit under src/ and config/ (git diff HASH^ HASH -- src config) is laid on my page by git apply, the cards look is drawn, and src and config are put back by git restore --source=3ee7ed37 --staged --worktree -- src config. The patch is kept beside the reports. A patch that does not apply is said so and nothing is drawn for it.
# What job 1104 said of itself follows.
# job 1104 (second builder; B5926 (2)): as job 1101, but a trial may name a FOLDER: the paths are put in by git restore --source=bfa3d3fa --staged --worktree (files the tip added come in, files it took out go out) and put back by git restore --source=3ee7ed37 --staged --worktree. Job 1101 was: as job 1100 but the ROUGH tier is drawn by my copy seat_pair_root_named_at_every_place.mjs (job 1100 found: with the tip's lights file in the page the row's own tool exits 1 on rough, the scene's root not named). A read, no build of the head, no head file changed, nothing committed to the tip.
# In the scratch tree of my own page /tmp/w/j2 (3ee7ed37) one trial at a time: the named page file(s) are taken as they stand on the
# tip bfa3d3fa (git checkout bfa3d3fa -- FILE), the look at his cards is drawn once on gl with the standing pair and its marked
# counting copy (seat_pair.mjs, the row's own tool), rough then film, read by lid_page_rows.py and lid_edge_lamp_left_out.py, and the
# file(s) are put back (git checkout 3ee7ed37 -- FILE); the tree must then read 0 files differing. The held look's and the blink's
# stills handed to lid_page_rows.py are my own page's of job 1099 (not of the trial): only the cards cells are read from a trial.
# Trials: env TRIALS, each "name=file[,file...]", space separated. Stills /dev/shm/rr3/t10/NAME, reports /dev/shm/g/b12/NAME.*
M=/home/user/workspace/VR-Poker; D=$M/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b12; W=/dev/shm/rr3/t10; L=$G/${JOBLOG:-job1109}.log; J=/tmp/w/j2; W9=/dev/shm/rr3/t9
TIERS=${TIERS:-rough film}
mkdir -p $G $W; cd $D || exit 1
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
say() { echo "$* $(mt)" >> $L; }
ok() { f=$(free); [ "$f" -ge 2000 ] && return 0; say "$1 not drawn: $f MB, under 2,000 MB"; return 1; }
RO=/dev/shm/t/w7.rough.glb; FI=/dev/shm/t/w7.film.glb
echo "start $(mt) free $(free) MB; page $(git -C $J rev-parse --short=8 HEAD), $(git -C $J status --short | wc -l) files differing; trials: $TRIALS" >> $L
[ "$(git -C $J rev-parse --short=8 HEAD)" = 3ee7ed37 ] || { say "page is not 3ee7ed37: nothing drawn"; exit 1; }
[ "$(git -C $J status --short | wc -l)" = 0 ] || { say "page differs before the first trial: nothing drawn"; exit 1; }
for tr in $TRIALS; do name=${tr%%=*}; spec=${tr#*=}; c=${spec%%:*}; p=$(echo "${spec#*:}" | tr "," " "); files="src config"
  git -C $M diff $c^ $c -- $p > $G/$name.patch; git -C $J apply $G/$name.patch >> $L 2>&1 || { say "$name: the patch of $c does not apply; nothing drawn"; git -C $J restore --source=3ee7ed37 --staged --worktree -- $files >> $L 2>&1; continue; }
  say "$name: the lines of $c in $p laid on the page ($(grep -c "^diff --git" $G/$name.patch) files, $(wc -l < $G/$name.patch) patch lines); $(git -C $J status --short | wc -l) files differing"
  for tier in $TIERS; do h=$RO; [ $tier = film ] && h=$FI
    n=$name/cards.$tier.gl; mkdir -p $W/$name
    ok $n && { tool=seat_pair.mjs; [ $tier = rough ] && tool=$S/seat_pair_root_named_at_every_place.mjs; xvfb-run -a node $tool --drawer gl --root $J --tier $tier --port 4631 --out $W/$n --heads named=$h,wb=$W9/wb.$tier.glb --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $W/$name/cards.$tier.gl.log 2>&1 < /dev/null; say "$n exit $?"; }
    python3 -B lid_page_rows.py --tier $tier --mark-report $W9/wb.$tier.json --held $W9/n.held.$tier.26.gl.png,$W9/wb.held.$tier.26.gl.png --cards $W/$n/named.$tier.rest.png,$W/$n/wb.$tier.rest.png --blink $W9/blink.$tier.gl/named.$tier.blink.png,$W9/blink.$tier.gl/wb.$tier.blink.png --out $G/$name.pagerows.gl.json > $G/$name.pagerows.$tier.gl.txt 2>&1; say "$name pagerows $tier exit $?"
    python3 -B lid_edge_lamp_left_out.py $W/$n/named.$tier.rest.png $W/$n/wb.$tier.rest.png --mark-report $W9/wb.$tier.json --step 1.3 --report $G/$name.cards.$tier.lamp_left_out.json > $G/$name.cards.$tier.lamp_left_out.txt 2>&1; say "$name lamp reader $tier exit $?"
  done
  if [ -n "$files" ]; then git -C $J restore --source=3ee7ed37 --staged --worktree -- $files >> $L 2>&1; fi
  say "$name: put back; $(git -C $J status --short | wc -l) files differing"
done
rm -rf $D/__pycache__ $S/__pycache__
say "trees: j2 $(cd $J && git status --short | wc -l) main-tracked $(cd $M && git status --short -uno | wc -l) files differing; free $(free) MB; done"
