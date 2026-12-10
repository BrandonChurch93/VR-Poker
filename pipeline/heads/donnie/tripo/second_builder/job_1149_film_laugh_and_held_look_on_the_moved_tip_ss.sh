#!/bin/bash
# job 1149 (second builder; a read after the joined line's tip moved to 3d532969; no build, no head file changed): on swiftshader, on the
# scratch tree of the tip /tmp/w/j3 at 3d532969, the standing pair by --head: the film laugh's lids and the held look's lids of both tiers, by the parts
# (laughf.ss held.ss) of rows_on_the_tip_parts_for_jobs_1096_and_1097.sh, as job 1097 drew them on bfa3d3fa. Each new report is set leaf by
# leaf beside its committed one of bfa3d3fa (second_builder/b5910/) by reports_beside_their_committed_ones_leaf_by_leaf.py.
# Disk is printed before each browser run; none under 2,000 MB.
M=/home/user/workspace/VR-Poker; S=$M/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b28; mkdir -p $G; L=$G/job1149.log
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
echo "job 1149 start $(mt) free $(df -m / | tail -1 | awk '{print $4}') MB; j3 $(cd /tmp/w/j3 && git rev-parse --short=9 HEAD), $(cd /tmp/w/j3 && git status --short | wc -l) files differing" > $L
[ "$(cd /tmp/w/j3 && git rev-parse --short=8 HEAD)" = 3d532969 ] || { echo "STOP: j3 is not at 3d532969 $(mt)" >> $L; exit 1; }
JOBLOG=job1149 bash $S/rows_on_the_tip_parts_for_jobs_1096_and_1097.sh laughf.ss held.ss
echo "parts done $(mt); j3 $(cd /tmp/w/j3 && git status --short | wc -l) files differing; main-tracked $(cd $M && git status --short -uno | wc -l) files differing" >> $L
python3 -B $S/reports_beside_their_committed_ones_leaf_by_leaf.py $S/b5910 /dev/shm/g/b10 $G/job1149_reports_3d532969_beside_bfa3d3fa.json laugh.film.26.ss.lid_edge.json laugh.film.26.ss.lid_edge_lamp_left_out.json laugh.film.13.ss.lid_edge.json laugh.film.13.ss.lid_edge_lamp_left_out.json held.rough.26.ss.lid_edge.json held.rough.26.ss.lid_edge_lamp_left_out.json held.film.26.ss.lid_edge.json held.film.26.ss.lid_edge_lamp_left_out.json >> $L 2>&1
echo "done $(mt)" >> $L
