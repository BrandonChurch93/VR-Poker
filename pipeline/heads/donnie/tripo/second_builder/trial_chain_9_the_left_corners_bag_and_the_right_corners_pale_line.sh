#!/bin/bash
# trial_chain_9_the_left_corners_bag_and_the_right_corners_pale_line.sh STEPS (second builder; B5032 (2), B5072): a chain for
# trial_pair_in_a_private_copy_of_the_folder_2.sh. Two readings of the folder that chains 1 to 8 do not take and whose rows pass
# on the standing pair. STEPS is a comma list of:
#   corner    B1838 (5), rough alone: neck_probe.mjs on the page tree /tmp/w/j2 (the folder's rough handed by --head; pose
#             you+widestSpeech: viseme_aa 1 + jawOpen 0.749, the look at the player 24.39,2.66,5.7; 26.3 handed to the page's
#             camera; the still and the dump of ONE run), then corner_black.py --rows 2918,2919,2920 --bag 8721:9163 --skin
#             0:7519 as the folder's reading was taken, then lay_a_corner_black_report_in_the_folders_json.py lays the report
#             as tiers.rough of corner_black_on_the_page_26_3.json (the reading that stood there goes under `before`).
#   paleline  B4516 (3), B4546, both tiers, gl: trace_box.py on chain 8's still of the carried hold (/dev/shm/rr3/w/
#             trK.TIER.hold.png, of the fitted file; chain 8's step stills must have run on this pair) with the box
#             855,525,895,560 (trace_at_the_carried_hold.sh's), then thin_pale_line_px_by_part.py --box 858,530,893,558
#             --over 12 into second_builder/right_corners_thin_pale_line_px_by_part_at_the_carried_hold_TIER_gl.json.
# In the environment: FITTED_FILM, FITTED_ROUGH (the pair fitted by the join's fit, as chain 8 takes them).
# Each step says its exit in /tmp/rr/chain9.log.txt. A reading is laid over the folder's json only when its tool's exit is 0.
# It judges nothing; a reading of a trial pair lies in the copy alone and is landed by no one. No bar and no row is changed.
STEPS=${1:?STEPS}; D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; W=/dev/shm/rr3/w; R=/dev/shm/rr3/crn; O=/tmp/rr/f9; L=/tmp/rr/chain9.log.txt
: ${FITTED_FILM:?} ${FITTED_ROUGH:?}
SAYS=${SAYS:-read again on a trial pair in a private copy of the folder, landed by no one}
cd $D || exit 1; mkdir -p $O; say() { echo "$1 $(date -u +%T)" >> $L; }
say "chain 9 steps $STEPS film $(sha256sum donnie-head.film.glb | cut -c1-8) fitted $(sha256sum $FITTED_FILM | cut -c1-8) rough $(sha256sum donnie-head.rough.glb | cut -c1-8) fitted $(sha256sum $FITTED_ROUGH | cut -c1-8)"
for s in ${STEPS//,/ }; do case $s in
  corner) rm -rf $R; mkdir -p $R
    ( cd /tmp/w/j2 && node $D/neck_probe.mjs --root /tmp/w/j2 --tier rough --head $D/donnie-head.rough.glb --out $R --aim 0.827,1.26,0 --fov 26.3 \
      --looks '{"you":[24.39,2.66,5.7]}' --faces '{"widestSpeech":{"viseme_aa":1,"jawOpen":0.749}}' \
      --stills you+widestSpeech --dumps --dumps-of-stills-only --port 4641 > $O/corner.probe.log 2>&1 < /dev/null )
    say "corner: neck_probe exit $?, j2 differs $(git -C /tmp/w/j2 status --short | wc -l)"
    python3 -B corner_black.py $R/dump.rough you+widestSpeech $R/donnie-head.rough.you+widestSpeech.png --rows 2918,2919,2920 --bag 8721:9163 --skin 0:7519 --report $O/corner.rough.json > $O/corner.txt 2>&1; x=$?
    say "corner: corner_black exit $x"
    [ $x = 0 ] && { python3 -B $S/lay_a_corner_black_report_in_the_folders_json.py $O/corner.rough.json $D/corner_black_on_the_page_26_3.json "$SAYS" > $O/corner.lay.txt 2>&1; say "corner: laid exit $?"; }
    cp $R/dump.rough/dump.meta.json $O/corner.dump.meta.json 2>/dev/null; rm -rf $R/dump.rough ;;
  paleline) for t in film rough; do case $t in film) f=$FITTED_FILM ;; *) f=$FITTED_ROUGH ;; esac
      st=$W/trK.$t.hold.png; n=$S/right_corners_thin_pale_line_px_by_part_at_the_carried_hold_${t}_gl.json
      [ -f $st ] || { say "paleline $t: no still $st (chain 8's step stills first)"; continue; }
      python3 -B trace_box.py --still $st --glb $f --box 855,525,895,560 --out $O/trK.$t.hold.line.trace.json > $O/trK.$t.hold.line.trace.log 2>&1; say "paleline $t: trace exit $?"
      python3 -B $S/thin_pale_line_px_by_part.py --still $st --trace $O/trK.$t.hold.line.trace.json --box 858,530,893,558 --over 12 --says "$SAYS" --out $O/$(basename $n) > $O/paleline.$t.txt 2>&1; x=$?
      [ $x = 0 ] && cp $O/$(basename $n) $n; say "paleline $t: thin_pale_line exit $x"
    done ;;
  *) say "no step $s" ;;
esac; done
rm -rf $D/__pycache__ $S/__pycache__; say "chain 9 done"
