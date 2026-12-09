#!/bin/bash
# trial_chain_8_the_fitted_pair.sh STEPS (second builder; B5032 (2)): a chain for trial_pair_in_a_private_copy_of_the_folder_2.sh
# (the view with a scratch /dev/shm/rr3). The folder's readings that are read on the pair's FITTED files (the join's fit lays the
# mouth in each), for the pair that lies in the folder (inside the view: the COPY). In the environment:
#   FITTED_FILM, FITTED_ROUGH          the two fitted files (outside git)
#   FIT_REPORT_FILM, FIT_REPORT_ROUGH  fit_mouth.py's reports of those fits (each must name the folder's raw head file as its input)
# STEPS, comma separated, in the order given:
#   points  trial_fitted_by_points_both_tiers.py --write (fitted_record, hold_opening_by_points, corner_slit_by_points,
#           lip_foot_by_points)
#   stills  15 stills from the seat at 26.3, 1600 x 900, by stills_by_jobs.sh into /dev/shm/rr3/w, each line taken from the
#           standing pair's own jobs files with the head file and the name changed and nothing else: the carried hold
#           (trK.TIER.hold[.ss]), the hold without the jaw (trF.TIER.hold[.ss]), sound F1.32 frame 23 (trF.TIER.f132[.ss]), the
#           laugh's peak on film (trF.film.laugh[.ss]) and the page's closed smile on film, gl (trF.film.smile)
#   read    trace_box.py on the two corner boxes of the nine pit stills (850,505,895,555 and 705,505,750,560: wider than the
#           reader's own 60 px box, which goes with the corner; corner_pit.py stops if a px of its box is not in the trace) and
#           on the saw-tooth row's box (722,532,757,552; film, the carried hold, gl); then corner_pit.py (three jsons),
#           lip_edge_bow.py (F1.32 on both tiers and drawers; the carried hold on film with the copy of F3 in /tmp/ap),
#           lip_point_off_middle.py (film, the laugh's peak, the copy in /tmp/ap) and lining_px_light_and_dark_in_a_box.py
#           (--dark 100), each into /tmp/rr/f8 and then laid over the folder's json of the same name
#   neck    neck_rows_on_the_join.py --tree /tmp/w/jn (the join's own two neck rows of rough, read on the folder's raw rough
#           head through the join's own mouth fit; it lays its fitted file in that tree for the run and puts the tree's own
#           file back; its entry is the key `landed`, the one the head's row reads: in the COPY alone, landed by no one)
# Each step says its exit in /tmp/rr/chain8.log.txt. STILLS_FROM=DIR in the environment: step stills draws nothing and copies
# DIR's stills of the same names with their records instead (a test on stills that stand). It judges nothing; a reading of a
# trial pair lies in the copy alone and is landed by no one.
STEPS=${1:?STEPS}; D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; W=/dev/shm/rr3/w; O=/tmp/rr/f8; L=/tmp/rr/chain8.log.txt
: ${FITTED_FILM:?} ${FITTED_ROUGH:?} ${FIT_REPORT_FILM:?} ${FIT_REPORT_ROUGH:?}
SAYS=${SAYS:-read again on a trial pair in a private copy of the folder, landed by no one}
cd $D || exit 1; mkdir -p $W $O; say() { echo "$1 $(date -u +%T)" >> $L; }
say "chain 8 steps $STEPS film $(sha256sum donnie-head.film.glb | cut -c1-8) fitted $(sha256sum $FITTED_FILM | cut -c1-8) rough $(sha256sum donnie-head.rough.glb | cut -c1-8) fitted $(sha256sum $FITTED_ROUGH | cut -c1-8)"
line() { # FILE NAME NEWNAME DRAWER : one line of a standing jobs file with the name, the head file and the drawer changed
  awk -F'|' -v n="$2" -v m="$3" -v d="$4" -v ff="$FITTED_FILM" -v fr="$FITTED_ROUGH" 'BEGIN{OFS="|"} $1==n {$1=m; $3=($2=="film"?ff:fr); $4=d; print; k=1} END{exit !k}' $S/jobs/$1 || say "no line $2 in $1"; }
for s in ${STEPS//,/ }; do case $s in
  points) python3 -B $S/trial_fitted_by_points_both_tiers.py --fitted-film $FITTED_FILM --fit-report-film $FIT_REPORT_FILM --fitted-rough $FITTED_ROUGH --fit-report-rough $FIT_REPORT_ROUGH --says "$SAYS" --write > $O/points.txt 2>&1; say "points exit $?: $(grep -c 'exit 0' $O/points.txt) of 5 exit 0" ;;
  stills) J=$O/stills.jobs.txt; : > $J
    for t in film rough; do
      line hold_jaw_three.jobs.txt k60F.$t.hold trK.$t.hold gl >> $J; line hold_jaw_three.jobs.txt k60F.$t.hold trK.$t.hold.ss ss >> $J
      line hold_ss_as_it_stands.jobs.txt w7F.$t.hold.ss trF.$t.hold gl >> $J; line hold_ss_as_it_stands.jobs.txt w7F.$t.hold.ss trF.$t.hold.ss ss >> $J
      line f132_ss_as_it_stands.jobs.txt w7F.$t.f132.ss trF.$t.f132 gl >> $J; line f132_ss_as_it_stands.jobs.txt w7F.$t.f132.ss trF.$t.f132.ss ss >> $J
    done
    line w7_stills.jobs.txt w7F.film.laugh trF.film.laugh gl >> $J; line w7_stills.jobs.txt w7F.film.laugh trF.film.laugh.ss ss >> $J
    echo "trF.film.smile|film|$FITTED_FILM|gl|26.3|pageSmileDonnie01cede1a|{\"mouthSmileLeft\":0.74,\"mouthSmileRight\":0.74,\"cheekSquintLeft\":0.48,\"cheekSquintRight\":0.48}" >> $J
    say "jobs $(grep -c '' $J)"
    if [ -n "$STILLS_FROM" ]; then while IFS='|' read -r n rest; do cp $STILLS_FROM/$n.png $STILLS_FROM/$n.png.record.json $W/ || say "no still $n in $STILLS_FROM"; done < $J; say "stills copied from $STILLS_FROM: $(ls $W/tr*.png | wc -l)"
    else ROOT=/tmp/w/j2 bash $S/stills_by_jobs.sh $J $W 4643; say "stills_by_jobs exit $?: $(ls $W/tr*.png 2>/dev/null | wc -l) stills, j2 differs $(git -C /tmp/w/j2 status --short | wc -l)"; fi ;;
  read) fit() { case $1 in film) echo $FITTED_FILM ;; *) echo $FITTED_ROUGH ;; esac; }
    tr() { # STILL TIER SIDE BOX : one trace
      python3 -B trace_box.py --still $W/$1.png --glb $(fit $2) --box $4 --out $O/$1.$3.trace.json > $O/$1.$3.trace.log 2>&1 || say "trace $1 $3 exit $?"; }
    PIT=""; for t in film rough; do for x in "" .ss; do for k in trK trF; do n=$k.$t.hold$x; tr $n $t right 850,505,895,555; tr $n $t left 705,505,750,560; done; done; done
    tr trF.film.smile film right 850,505,895,555; tr trF.film.smile film left 705,505,750,560; tr trK.film.hold film saw 722,532,757,552
    say "traces: $(ls $O/*.trace.json 2>/dev/null | wc -l) of 19"
    pit() { # OUT.json then NAME=STILL:TIER ...
      out=$1; shift; A=(); for e in "$@"; do n=${e%%=*}; r=${e#*=}; st=${r%%:*}; t=${r#*:}; A+=(--still "$n=$W/$st.png:$(fit $t):$O/$st.right.trace.json:$O/$st.left.trace.json"); done
      python3 -B $S/corner_pit.py "${A[@]}" --says "$SAYS" --out $O/$(basename $out) > $O/$(basename $out).txt 2>&1; x=$?; [ $x = 0 ] && cp $O/$(basename $out) $out; say "corner_pit $(basename $out) exit $x"; }
    pit $S/corner_pit_at_the_carried_hold_fitted.json film_hold_gl=trK.film.hold:film film_hold_ss=trK.film.hold.ss:film rough_hold_gl=trK.rough.hold:rough rough_hold_ss=trK.rough.hold.ss:rough
    pit $D/corner_pit_at_the_hold_fitted.json film_hold_gl=trF.film.hold:film film_hold_ss=trF.film.hold.ss:film rough_hold_gl=trF.rough.hold:rough rough_hold_ss=trF.rough.hold.ss:rough
    pit $S/corner_pit_at_the_pages_closed_smile_fitted_film_gl.json film_pages_closed_smile_gl=trF.film.smile:film
    lay() { x=$1; n=$2; [ $x = 0 ] && cp $O/$(basename $n) $n; say "$3 exit $x"; }
    n=$D/lip_edge_bow_at_sound_f132_frame_23_fitted.json
    python3 -B $S/lip_edge_bow.py --still film_f132_gl=$W/trF.film.f132.png:$FITTED_FILM --still film_f132_ss=$W/trF.film.f132.ss.png:$FITTED_FILM --still rough_f132_gl=$W/trF.rough.f132.png:$FITTED_ROUGH --still rough_f132_ss=$W/trF.rough.f132.ss.png:$FITTED_ROUGH --says "$SAYS" --out $O/$(basename $n) > $O/bow.f132.txt 2>&1; lay $? $n "lip_edge_bow F1.32"
    n=$S/lip_edge_bow_at_the_carried_hold_fitted_film.json
    python3 -B $S/lip_edge_bow.py --still film_hold_gl=$W/trK.film.hold.png:$FITTED_FILM --still film_hold_ss=$W/trK.film.hold.ss.png:$FITTED_FILM --copy /tmp/ap/F3.png --says "$SAYS" --out $O/$(basename $n) > $O/bow.hold.txt 2>&1; lay $? $n "lip_edge_bow carried hold"
    n=$D/lip_point_off_middle_at_the_laugh_fitted_film.json
    python3 -B $S/lip_point_off_middle.py --still film_laugh_gl=$W/trF.film.laugh.png --still film_laugh_ss=$W/trF.film.laugh.ss.png --copy /tmp/ap/F3.png --says "$SAYS" --out $O/$(basename $n) > $O/point.txt 2>&1; lay $? $n "lip_point_off_middle"
    n=$S/lining_px_at_the_lower_lips_left_corner_at_the_carried_hold_film_gl_box_at_the_corner.json
    python3 -B lining_px_light_and_dark_in_a_box.py --trace $O/trK.film.hold.saw.trace.json --dark 100 --out $O/$(basename $n) > $O/saw.txt 2>&1; lay $? $n "lining_px saw-tooth box" ;;
  neck) python3 -B neck_rows_on_the_join.py --tree /tmp/w/jn > $O/neck.txt 2>&1; say "neck_rows_on_the_join exit $?, jn differs $(git -C /tmp/w/jn status --short | wc -l)" ;;
  *) say "no step $s" ;;
esac; done
rm -rf $D/__pycache__ $S/__pycache__; say "chain 8 done"
