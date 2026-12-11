#!/bin/bash
# trial_chain_10b_the_texels_to_his_at_their_place.sh STEPS (second builder; B6272 (1), Dec 11). A chain for
# trial_pair_in_a_private_copy_of_the_folder_2.sh. It reads the ROUGH that lies in the folder (inside the view: the COPY).
# The third row of the wedge and the dash (B2711 (2)) opens texels_to_his_at_their_place_rough.json, which chain 10 did not
# write. STEP texels: the folder's reader as it stands, with the box the row asks and the reader's own 2.4 mm, 8 degrees, 1.0 mm:
#   python3 -B texels_to_his_at_their_place.py --his /tmp/tripo/his.inframe.glb --glb donnie-head.rough.glb
#           --box-mm 95,112,-40,0,-100,-60 --out texels_to_his_at_their_place_rough.json
# Arithmetic on two files; no browser, no draw. The step says its exit in /tmp/rr/chain10b.log.txt. It judges nothing; a reading
# of a trial pair lies in the copy alone and is landed by no one. A read on a scratch file calls nothing MET and places nothing.
STEPS=${1:?STEPS}; D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; L=/tmp/rr/chain10b.log.txt; HIS=/tmp/tripo/his.inframe.glb
cd $D || exit 1; say() { echo "$1 $(TZ=America/Boise date "+%-I:%M:%S %p")" >> $L; }
say "chain 10b steps $STEPS rough $(sha256sum donnie-head.rough.glb | cut -c1-8) his $(sha256sum $HIS | cut -c1-8)"
x=0
for s in ${STEPS//,/ }; do case $s in
  texels) python3 -B texels_to_his_at_their_place.py --his $HIS --glb donnie-head.rough.glb --box-mm 95,112,-40,0,-100,-60 --out texels_to_his_at_their_place_rough.json > /tmp/rr/texels10b.txt 2>&1; e=$?; [ $e = 0 ] || x=4
    say "texels_to_his_at_their_place exit $e: $(tail -1 /tmp/rr/texels10b.txt | cut -c1-240)" ;;
  *) say "no step $s"; x=2 ;;
esac; done
rm -rf $D/__pycache__; say "chain 10b done, exit $x"; exit $x
