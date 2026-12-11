#!/bin/bash
# job 1260 (second builder): TWO ROWS OF THE GATE BY VALUE on the x5 scratch rough FITTED (1a3f4fea), after job 1259 read them
# red BY RECORD (the tree's records hold the standing fitted rough's sha256 6d6ee6fb). A read on a scratch file: it calls
# nothing MET, places nothing, lays nothing in the join's tree, writes no record of the tree, mends nothing.
#  (1) rough_mouth_on_the_join.test.mjs: the dark line above the tooth tops at the laugh's peak, rough, 26.3 from the seat, box
#      700,515,885,615, both drawers; the row's floor: not more than 73 columns (the bar 0 of B3227 (2): NOT MET). FOUR stills by
#      the stills tool in my page tree /tmp/w/j2 (the tree's record was drawn in another page tree, b08c7556, by ring_still.mjs:
#      so the standing fitted rough 6d6ee6fb is drawn here too, and the two are read side by side in ONE tree), then the
#      folder's reader line_above_the_tooth_tops.py (not changed) on each still, and the px that differ between the two stills.
#  (2) tests/scene.men.holds.test.ts, "lips.measured.json is what is read from his head and body files now": the tree's own
#      measureLips, read with its own --dir on a folder outside the tree that holds the tree's men's files with the fitted x5
#      rough and the fitted standing film (as the gate laid them), said BY KEY against the tree's record; and once on the tree
#      as it lies.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b60; W=/dev/shm/rr3/x5l; mkdir -p $G $W; L=$G/job_1260.log
free=$(df -m / | awk 'NR>1{print $4}'); echo "job 1260 start $(TZ=America/Boise date '+%-I:%M:%S %p') free on / $free MB; main $(git -C $S rev-parse HEAD | cut -c1-9), $(git -C $S status --short | wc -l) files differing" > $L
[ "$free" -ge 2000 ] || { echo "not run: under the floor" >> $L; exit 3; }
X=/dev/shm/f/x5t.n.rough.glb; W7=/dev/shm/f/w7.j3.n.rough.glb
[ "$(sha256sum $X | cut -c1-8)" = 1a3f4fea ] && [ "$(sha256sum $W7 | cut -c1-8)" = 6d6ee6fb ] && [ "$(sha256sum /dev/shm/f/x5t.n.film.glb | cut -c1-8)" = 2da45963 ] || { echo "not run: a fitted file is not the one named" >> $L; exit 4; }
echo "j2 $(git -C /tmp/w/j2 rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/j2 status --short | wc -l); j3 $(git -C /tmp/w/j3 rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/j3 status --short | wc -l)" >> $L
# (2) first: no browser, seconds
M=/dev/shm/f/x5men; rm -rf $M; mkdir -p $M; for f in /tmp/w/j3/public/assets/men/*; do ln -s $f $M/; done
rm -f $M/donnie-head.rough.glb $M/donnie-head.film.glb; cp $X $M/donnie-head.rough.glb; cp /dev/shm/f/x5t.n.film.glb $M/donnie-head.film.glb
cd /tmp/w/j3
echo "== (2) the tree as it lies" >> $L; npx tsx $S/lips_measured_by_key_of_the_tree_as_it_lies.mts $G/lips_measured_by_key_j3_as_it_lies.json Donnie >> $L 2>&1; echo "exit $?" >> $L
echo "== (2) the fitted x5 rough and the fitted standing film, by --dir" >> $L; npx tsx $S/lips_measured_by_key_of_the_tree_as_it_lies.mts $G/lips_measured_by_key_x5_fitted_rough.json Donnie --dir $M >> $L 2>&1; echo "exit $?" >> $L
rm -rf $M; echo "j3 differs $(git -C /tmp/w/j3 status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
# (1) the stills
rm -f $W/*.png $W/*.log $W/*.json $W/done.txt
LA='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
J=$G/stills_jobs.txt; : > $J
for Dr in gl ss; do echo "line.standing.laugh.$Dr|rough|$W7|$Dr|26.3|laughPeakA62f|$LA" >> $J; echo "line.x5.laugh.$Dr|rough|$X|$Dr|26.3|laughPeakA62f|$LA" >> $J; done
echo "free before the browser $(df -m / | awk 'NR>1{print $4}') MB" >> $L
ROOT=/tmp/w/j2 TOOL=$S/ring_still_root_named_at_every_hook.mjs bash $S/stills_by_jobs_2.sh $J $W 4643
cat $W/done.txt >> $L; echo "stills $(ls $W/*.png 2>/dev/null | wc -l); j2 differs $(git -C /tmp/w/j2 status --short | wc -l)" >> $L
cd $S
python3 -B - >> $L 2>&1 <<PY
import json
d = json.load(open('/tmp/w/j3/pipeline/heads/donnie/tripo/line_above_the_tooth_tops_on_the_join.json'))
print("the tree's record (head %s, page tree %s): gl %d of %d columns (%d px), ss %d of %d columns (%d px); the row's floor 73" % (d['headSha256'][:8], d['gl']['pageTreeTheStillWasDrawnIn'][:8], d['gl']['columnsWithALine'], d['gl']['columnsWithATeethsTop'], d['gl']['linesDarkPx'], d['ss']['columnsWithALine'], d['ss']['columnsWithATeethsTop'], d['ss']['linesDarkPx']))
PY
for Dr in gl ss; do for K in standing x5; do
  python3 -B $D/line_above_the_tooth_tops.py --still $W/line.$K.laugh.$Dr.png --box 700,515,885,615 --out $G/line_above_the_tooth_tops.$K.$Dr.json > $G/reader.$K.$Dr.txt 2>&1; e=$?
  python3 -B - >> $L 2>&1 <<PY
import json
try:
    r = json.load(open('$G/line_above_the_tooth_tops.$K.$Dr.json')); rec = json.load(open('$W/line.$K.laugh.$Dr.png.record.json'))
    print('$K $Dr: reader exit $e; head %s; drawer asked %s; columns with a teeth top %d; whose first tooth-like px is not the top %d; COLUMNS WITH A LINE %d; dark px %d; at x %s' % (rec['head']['sha256'][:8], rec['drawerAsked'], r['columnsWithATeethsTop'], r['columnsWhoseFirstToothLikePxIsNotTheToothsTop'], r['columnsWithALine'], r['linesDarkPx'], [c['x'] for c in r['columns'] if c['lineDarkPx'] >= 1]))
except Exception as x: print('$K $Dr: reader exit $e; no reading:', x)
PY
done
  echo "== px that differ, standing fitted and x5 fitted, the laugh's peak, $Dr" >> $L
  python3 -B two_stills_cropped_alike_at_1x.py --a $W/line.standing.laugh.$Dr.png --b $W/line.x5.laugh.$Dr.png --split-at 800 --says "the standing rough fitted 6d6ee6fb and the x5 scratch rough fitted 1a3f4fea from the seat at 26.3, the laugh's peak, drawer $Dr: the px that differ; no cut; a read on a scratch file" --record $G/x5_fitted_stills_px_that_differ_laugh.$Dr.26.3.json >> $L 2>&1
done
echo "end $(TZ=America/Boise date '+%-I:%M:%S %p') free on / $(df -m / | awk 'NR>1{print $4}') MB; j3 differs $(git -C /tmp/w/j3 status --short | wc -l); j2 differs $(git -C /tmp/w/j2 status --short | wc -l)" >> $L; rm -rf __pycache__ $D/__pycache__
