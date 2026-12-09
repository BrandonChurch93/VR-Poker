#!/bin/bash
# eye_still_jobs_either_tier.sh TIER JOBDIR FIRST_NUMBER (film_reread_eye_still_jobs.sh with one change: MARKS_AS_IN in the
# environment goes to the pupil's counting copy mk too, not to wb alone; rough's disc holds no point under the pupil's luma, so
# without it pupil_mark.py stops on rough. Film is made as before): writes one queue job a still (one_heavy_job_at_a_time.sh's queue) for the
# stills the eyes' page readings are read from, of this folder's TIER head file and its two marked copies: reread_eye_stills.sh's
# stills (ring, n17, mk17, wb17, n13gl, n26gl, wb13gl, wb26gl, cards17), the close pair on gl (nclose, wbclose) and the laugh's
# eight (n26, wb26, n13, wb13 .TIER.laugh on gl; n26ss .. on ss), each as that script and laugh_lid_rows_on_a_rough.sh draw them.
# One still a job so that another job can stand between two. Not drawn here because they stand already when the lids' rows were
# read: n26, wb26 (held_look_lid_edge_draws.sh), cards26, blink26 (cards_look_and_shut_eye_draws.sh); copy those into E by hand.
# The marked copies are made first, here, by pupil_mark.py (mk: --pupil magenta; wb: --whole-ball --pupil magenta), into M.
T=${1:?TIER}; J=${2:?JOBDIR}; N=${3:?FIRST NUMBER}; D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/tmp/w/j2; E=/tmp/rr/e; M=/tmp/rr/m; H=$D/donnie-head.$T.glb; mkdir -p $J $E $M; cd $D || exit 1
python3 -B pupil_mark.py mark --glb $H --out $M/mk.$T.glb --pupil magenta ${MARKS_AS_IN:+--marks-as-in $MARKS_AS_IN} --report $M/mk.$T.json > $M/mk.$T.log 2>&1 || exit 1
python3 -B pupil_mark.py mark --glb $H --out $M/wb.$T.glb --whole-ball --pupil magenta ${MARKS_AS_IN:+--marks-as-in $MARKS_AS_IN} --report $M/wb.$T.json > $M/wb.$T.log 2>&1 || exit 1
rm -rf $D/__pycache__
SEAT="--place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1280,720"
LAUGH='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
job() { n=$1; shift; f=$J/$(printf '%04d' $N).eye_$T.$n.sh; N=$((N + 1))
  { echo '#!/bin/bash'; echo "cd $D || exit 1"; echo "$* > $E/$n.log 2>&1 < /dev/null; e=\$?"; echo "echo \"$T $n exit \$e \$(TZ=America/Boise date '+%-I:%M:%S %p') j2 differ \$(git -C $R status --short | wc -l)\" >> /tmp/rr/done.txt; exit \$e"; } > $f; }
st() { n=$1; h=$2; shift; shift; job $n node $D/ring_still.mjs --root $R --tier $T --head $h --out $E/$n.png --port 4631 "$@"; }
stgl() { n=$1; h=$2; shift; shift; job $n xvfb-run -a node $D/ring_still.mjs --root $R --tier $T --head $h --out $E/$n.png --port 4631 --drawer gl "$@"; }
stgl n26gl.$T $H $SEAT --fov 26.3; stgl wb26gl.$T $M/wb.$T.glb $SEAT --fov 26.3; stgl n13gl.$T $H $SEAT --fov 13.3; stgl wb13gl.$T $M/wb.$T.glb $SEAT --fov 13.3
for fov in 26.3 13.3; do for n in n:$H wb:$M/wb.$T.glb; do
  stgl ${n%%:*}${fov%%.*}.$T.laugh ${n#*:} $SEAT --fov $fov --face laughPeakA62f --shapes "'$LAUGH'"
done; done
stgl nclose.$T $H; stgl wbclose.$T $M/wb.$T.glb
st ring.$T $H
st n17.$T $H $SEAT --fov 17; st mk17.$T $M/mk.$T.glb $SEAT --fov 17; st wb17.$T $M/wb.$T.glb $SEAT --fov 17
job cards17.$T node $D/seat_pair.mjs --root $R --tier $T --port 4631 --out $E/cards17.$T --heads mk=$M/mk.$T.glb --page-eye-look --faces "'{\"rest\":{}}'"
for fov in 26.3 13.3; do for n in n:$H wb:$M/wb.$T.glb; do
  job ${n%%:*}${fov%%.*}ss.$T.laugh xvfb-run -a node $D/ring_still.mjs --root $R --tier $T --head ${n#*:} --out $E/${n%%:*}${fov%%.*}ss.$T.laugh.png --port 4631 --drawer ss $SEAT --fov $fov --face laughPeakA62f --shapes "'$LAUGH'"
done; done
ls $J | wc -l
