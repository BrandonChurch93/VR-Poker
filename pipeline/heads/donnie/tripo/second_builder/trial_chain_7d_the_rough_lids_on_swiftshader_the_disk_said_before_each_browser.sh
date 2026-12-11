#!/bin/bash
# trial_chain_7d_the_rough_lids_on_swiftshader_the_disk_said_before_each_browser.sh (second builder; B6272 (1), Dec 11): a chain
# for trial_pair_in_a_private_copy_of_the_folder_2.sh (the view with a scratch /dev/shm/rr3). It is the step lids of chain 7's
# file for the ROUGH alone, with three things changed and nothing else: the disk is said before each browser and none is
# opened under 2,000 MB (B5893 (4)); the clock is Mountain Time; the log is /tmp/rr/chain7d.log.txt. Of the ROUGH head file
# that lies in the folder (inside the view: the COPY), as the landings drew and read them:
#   lid_edge_stills.mjs, SwiftShader, 13.3, seed 2, frame first and frame cards, three draws each, one at a time, into
#   /dev/shm/rr3/lid2/lid.rough.{first,cards}.N; then
#   reread_lid_counted_px.py --tier rough --draws /dev/shm/rr3/lid2 --root /tmp/w/j2 --write
#   (lid_counted_px_off_the_edge_on_the_page.json: the rough's two frames; the film's entry there is left as it lies)
# READ_ONLY=1 in the environment: no still is drawn. It judges nothing; a reading of a trial pair lies in the copy alone and is
# landed by no one. A read on a scratch file calls nothing MET and places nothing.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/tmp/w/j2; L=/tmp/rr/chain7d.log.txt; LD=/dev/shm/rr3/lid2; t=rough
SAYS=${SAYS:-read again on a trial pair in a private copy of the folder, landed by no one}
cd $D || exit 1; say() { echo "$1 $(TZ=America/Boise date "+%-I:%M:%S %p")" >> $L; }; free() { df -m / | tail -1 | awk '{print $4}'; }; x=0
say "chain 7d rough $(sha256sum donnie-head.rough.glb | cut -c1-8) j2 $(git -C $R rev-parse --short=8 HEAD) differs $(git -C $R status --short | wc -l)"
mkdir -p $LD
[ "$READ_ONLY" = 1 ] || for fr in first cards; do for i in 1 2 3; do O=$LD/lid.$t.$fr.$i; f=$(free); say "lid.$t.$fr.$i: free $f MB"
    [ "$f" -ge 2000 ] || { say "not drawn: under 2,000 MB"; exit 5; }
    node lid_edge_stills.mjs --root $R --out $O --head $D/donnie-head.$t.glb --tier $t --fov 13.3 --seed 2 --frame $fr > $O.log 2>&1 < /dev/null; e=$?; [ $e = 0 ] || x=4; say "lid.$t.$fr.$i exit $e"; done; done
python3 -B reread_lid_counted_px.py --tier $t --draws $LD --root $R --says "$SAYS" --write > $LD/reread.$t.txt 2>&1; e=$?; [ $e = 0 ] || x=4; say "reread_lid_counted_px $t exit $e"
rm -rf $D/__pycache__; say "chain 7d done, exit $x, j2 differs $(git -C $R status --short | wc -l)"; exit $x
