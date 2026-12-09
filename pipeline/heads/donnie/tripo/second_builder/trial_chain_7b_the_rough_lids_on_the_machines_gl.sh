#!/bin/bash
# trial_chain_7b_the_rough_lids_on_the_machines_gl.sh (second builder): a chain for
# trial_pair_in_a_private_copy_of_the_folder_2.sh (the view with a scratch /dev/shm/rr3). The rough lid rows that have a
# second case on the machine's own GL (B3884 (4)), of the ROUGH head file that lies in the folder (inside the view: the COPY),
# drawn and read as the standing rough's were (commit 3f97906ca), one still at a time:
#   1 cards_look_and_shut_eye_draws.sh rough gl : the look at his cards (frame 33) and eyeBlink 1 from the seat at 26.3, the
#     head file and its whole-ball counting copy /dev/shm/rr3/held/wb.rough.glb (made by chain 5 in this view; it stops if
#     that copy is not of the folder's rough), into /dev/shm/rr3/cards/{cards,blink}.rough.gl
#   2 lid_page_rows.py --tier rough --cards .. --blink .. --out lid_edge_on_the_page_26_3_gl.json
#   3 lid_edge_stills.mjs --drawer gl, 13.3, seed 2, frame cards, three draws, into /dev/shm/rr3/lid2/lid.rough.cards.gl.N
#   4 lid_counted_px_row.py --draws rough:cards:the three --root /tmp/w/j2 --out lid_counted_px_off_the_edge_on_the_page_gl.json
# NOT read here: lid_specks_on_the_page.json (the page's builder's probe draws the page tree's own rough and takes no head
# file; it wants a commit of the page tree that holds the head).
# READ_ONLY=1 in the environment: no still is drawn. Each step says its exit in /tmp/rr/chain7b.log.txt. It judges nothing; a
# reading of a trial pair lies in the copy alone and is landed by no one.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; R=/tmp/w/j2; L=/tmp/rr/chain7b.log.txt
H=/dev/shm/rr3/held; C=/dev/shm/rr3/cards; LD=/dev/shm/rr3/lid2
cd $D || exit 1; say() { echo "$1 $(date -u +%T)" >> $L; }
own=$(sha256sum donnie-head.rough.glb | cut -d' ' -f1)
say "chain 7b rough $(echo $own | cut -c1-8) j2 $(git -C $R rev-parse --short=8 HEAD) differs $(git -C $R status --short | wc -l)"
wb=$(python3 -B -c "import json; print(json.load(open('$H/wb.rough.json'))['readSha256'])" 2>/dev/null)
[ "$wb" = "$own" ] || { say "the counting copy $H/wb.rough.glb is not of the folder's rough ($wb): stop"; exit 3; }
mkdir -p $C $LD
[ "$READ_ONLY" = 1 ] || { bash $S/cards_look_and_shut_eye_draws.sh rough gl; say "cards look and shut eye on gl exit $?"; }
python3 -B lid_page_rows.py --tier rough --mark-report $H/wb.rough.json --cards $C/cards.rough.gl/named.rough.rest.png,$C/cards.rough.gl/wb.rough.rest.png --blink $C/blink.rough.gl/named.rough.blink.png,$C/blink.rough.gl/wb.rough.blink.png --out lid_edge_on_the_page_26_3_gl.json > $C/lid_page_rows.rough.gl.txt 2>&1; say "lid_page_rows gl exit $?"
[ "$READ_ONLY" = 1 ] || for i in 1 2 3; do O=$LD/lid.rough.cards.gl.$i
  xvfb-run -a node lid_edge_stills.mjs --drawer gl --root $R --out $O --head $D/donnie-head.rough.glb --tier rough --fov 13.3 --seed 2 --frame cards > $O.log 2>&1 < /dev/null; say "lid.rough.cards.gl.$i exit $?"; done
python3 -B lid_counted_px_row.py --draws "rough:cards:$LD/lid.rough.cards.gl.1,$LD/lid.rough.cards.gl.2,$LD/lid.rough.cards.gl.3" --root $R --out lid_counted_px_off_the_edge_on_the_page_gl.json > $LD/lid_counted_px_row.rough.gl.txt 2>&1; say "lid_counted_px_row gl exit $?"
rm -rf $D/__pycache__; say "chain 7b done, j2 differs $(git -C $R status --short | wc -l)"
