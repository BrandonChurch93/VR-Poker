#!/bin/bash
# trial_chain_7_the_lids_and_the_far_eye.sh STEPS TIER [TIER] (second builder): a chain for
# trial_pair_in_a_private_copy_of_the_folder_2.sh (the view with a scratch /dev/shm/rr3). Of the TIER head file that lies in
# the folder (inside the view: the COPY), as the landings drew and read them. STEPS, comma separated:
#   lids    lid_edge_stills.mjs, SwiftShader, 13.3, seed 2, frame first and frame cards, three draws each (about 1,030 s a
#           draw on this machine, MEASURED on the film at its landing), into /dev/shm/rr3/lid2/lid.TIER.{first,cards}.N; then
#           reread_lid_counted_px.py --tier TIER --draws /dev/shm/rr3/lid2 --root /tmp/w/j2 --write
#           (lid_counted_px_off_the_edge_on_the_page.json)
#   fareye  FILM alone: seat_pair.mjs, the look at his cards as the page lays it, 26.3, three draws on SwiftShader and three on
#           gl, of the folder's film head alone, into /dev/shm/rr3/fe2/fe.{ss,gl}.N; then far_eye_dark.py, box 496,381,512,396,
#           --as landed (the head test's row reads that key alone; in the COPY the trial's file stands as the folder's head,
#           and the key says nothing of a landing outside the copy: the trial is landed by no one), once a drawer, against the NAMED file's stills, which must lie in /dev/shm/rr3/fe/fe.{ss,gl}.N/
#           named.film.rest.png with their records (copy them into the view's scratch before the chain; the standing head's
#           reading used the same six stills of 657a61c8 on the page 3ee7ed37)
# READ_ONLY=1 in the environment: no still is drawn; the readers alone run on the stills that lie in the view's scratch.
# Each step says its exit in /tmp/rr/chain7.log.txt. One still at a time. It judges nothing; a reading of a trial pair lies in
# the copy alone and is landed by no one.
STEPS=${1:?STEPS}; shift; TIERS=${*:-film rough}; D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/tmp/w/j2; L=/tmp/rr/chain7.log.txt
SAYS=${SAYS:-read again on a trial pair in a private copy of the folder, landed by no one}
cd $D || exit 1; say() { echo "$1 $(date -u +%T)" >> $L; }
say "chain 7 steps $STEPS tiers $TIERS film $(sha256sum donnie-head.film.glb | cut -c1-8) rough $(sha256sum donnie-head.rough.glb | cut -c1-8)"
for s in ${STEPS//,/ }; do case $s in
  lids) LD=/dev/shm/rr3/lid2; mkdir -p $LD; for t in $TIERS; do
      [ "$READ_ONLY" = 1 ] || for fr in first cards; do for i in 1 2 3; do O=$LD/lid.$t.$fr.$i
        node lid_edge_stills.mjs --root $R --out $O --head $D/donnie-head.$t.glb --tier $t --fov 13.3 --seed 2 --frame $fr > $O.log 2>&1 < /dev/null; say "lid.$t.$fr.$i exit $?"; done; done
      python3 -B reread_lid_counted_px.py --tier $t --draws $LD --root $R --says "$SAYS" --write > $LD/reread.$t.txt 2>&1; say "reread_lid_counted_px $t exit $?"; done ;;
  fareye) FE=/dev/shm/rr3/fe2; NM=/dev/shm/rr3/fe; mkdir -p $FE
    [ "$READ_ONLY" = 1 ] || for i in 1 2 3; do node seat_pair.mjs --root $R --tier film --port 4631 --out $FE/fe.ss.$i --heads file=$D/donnie-head.film.glb --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $FE/fe.ss.$i.log 2>&1 < /dev/null; say "fe.ss.$i exit $?"; done
    [ "$READ_ONLY" = 1 ] || for i in 1 2 3; do xvfb-run -a node seat_pair.mjs --root $R --tier film --port 4631 --drawer gl --out $FE/fe.gl.$i --heads file=$D/donnie-head.film.glb --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $FE/fe.gl.$i.log 2>&1 < /dev/null; say "fe.gl.$i exit $?"; done
    for dr in swiftshader:ss llvmpipe:gl; do k=${dr#*:}
      python3 -B far_eye_dark.py --drawer ${dr%%:*} --box 496,381,512,396 --named $NM/fe.$k.1/named.film.rest.png,$NM/fe.$k.2/named.film.rest.png,$NM/fe.$k.3/named.film.rest.png --file $FE/fe.$k.1/file.film.rest.png,$FE/fe.$k.2/file.film.rest.png,$FE/fe.$k.3/file.film.rest.png --as landed --out far_eye_dark_at_the_cards_look_26_3.json > $FE/far_eye_dark.$k.txt 2>&1; say "far_eye_dark ${dr%%:*} exit $?"; done ;;
  *) say "no step $s" ;;
esac; done
rm -rf $D/__pycache__; say "chain 7 done, j2 differs $(git -C $R status --short | wc -l)"
