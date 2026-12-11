#!/bin/bash
# trial_chain_10_the_pale_rim_the_wedge_and_the_dash.sh STEPS (second builder; B6272 (1), Dec 11): a chain for
# trial_pair_in_a_private_copy_of_the_folder_2.sh. The seven rows of the skin beside the hair's front edge before the ear
# (the sideburn's foot at point 1457): the pale rim by the light alone (B2571 (6)), the pale rim bar by bar (B2660 (1)), the
# wedge and the dash (B2711 (2)). Their three records name the rough's sha256, so on a rough that differs they are unread
# until the folder's own three readers run on stills of that rough. No chain of mine did that; this one does, by the
# folder's own tools as they stand and by pale_rim_draws.sh's own four command lines. STEPS, comma separated, in order:
#   draws   the ROUGH that lies in the folder (inside the view: the COPY), at rest, 26.3, cam x3, 1920x1080, with Brandon's
#           file in the head's frame beside it (--his /tmp/tripo/his.inframe.glb --hisShader; never in git), by
#           from_the_hairs_builder/game_three_views.mjs on the page's tree /tmp/w/j2 (3ee7ed375, as the folder's records):
#           lit and grey on swiftshader, lit and grey on gl, one browser at a time; the disk is printed before each and
#           none is drawn under 2,000 MB. Stills in /tmp/rr/rim (inside the view: the copy's scratch).
#   read    pale_rim_at_the_hairs_foot.py, pale_rim_line_by_line.py and wedge_and_dash_px.py on those stills, each
#           written to the folder's own name (inside the view: into the COPY), as the rows read them.
# THE RAW ROUGH IS DRAWN, WITH THE JOIN'S FIT LEFT OUT, as the folder's three records were (they read no mouth).
# Each step says its exit in /tmp/rr/chain10.log.txt. It judges nothing; a reading of a trial pair lies in the copy alone
# and is landed by no one. A read on a scratch file calls nothing MET and places nothing.
STEPS=${1:?STEPS}; D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/tmp/rr/rim; L=/tmp/rr/chain10.log.txt; J=/tmp/w/j2; HIS=/tmp/tripo/his.inframe.glb
cd $D || exit 1; say() { echo "$1 $(TZ=America/Boise date "+%-I:%M:%S %p")" >> $L; }; free() { df -m / | tail -1 | awk '{print $4}'; }
say "chain 10 steps $STEPS rough $(sha256sum donnie-head.rough.glb | cut -c1-8) his $(sha256sum $HIS | cut -c1-8) page $(git -C $J rev-parse --short=9 HEAD), differing there $(git -C $J status --short | wc -l)"
x=0
for s in ${STEPS//,/ }; do case $s in
  draws) mkdir -p $R
    for dr in ss gl; do [ $dr = ss ] && DRW=swiftshader || DRW=gl
      for p in lit grey; do X=(); [ $p = grey ] && X=(--paint grey); f=$(free); say "file.$dr.$p: free $f MB"
        [ "$f" -ge 2000 ] || { say "file.$dr.$p not drawn: under 2,000 MB"; x=3; continue; }
        xvfb-run -a node $D/from_the_hairs_builder/game_three_views.mjs --root $J --tier rough --heads file=$D/donnie-head.rough.glb --his $HIS --hisShader --views rest:0:0 --cams x3:26.3:0.698:1.320:0.041 --format 1920,1080 --drawer $DRW --port 4621 "${X[@]}" --out $R/file.$dr.$p > $R/file.$dr.$p.log 2>&1 < /dev/null
        e=$?; [ $e = 0 ] || x=4; say "file.$dr.$p exit $e"
      done
    done ;;
  read) DRAWS="ss:$R/file.ss.lit:$R/file.ss.grey;gl:$R/file.gl.lit:$R/file.gl.grey"
    python3 -B pale_rim_at_the_hairs_foot.py --draws "$DRAWS" --out $D/pale_rim_at_the_hairs_foot_26_3.json > /tmp/rr/rim.foot.txt 2>&1; e=$?; [ $e = 0 ] || x=5; say "pale_rim_at_the_hairs_foot exit $e"
    python3 -B pale_rim_line_by_line.py --draws "$DRAWS" --out $D/pale_rim_line_by_line_26_3.json > /tmp/rr/rim.lines.txt 2>&1; e=$?; [ $e = 0 ] || x=5; say "pale_rim_line_by_line exit $e"
    python3 -B wedge_and_dash_px.py --draws "ss:$R/file.ss.lit;gl:$R/file.gl.lit" --out $D/wedge_and_dash_px_rough.json > /tmp/rr/rim.wedge.txt 2>&1; e=$?; [ $e = 0 ] || x=5; say "wedge_and_dash_px exit $e" ;;
  *) say "no step $s"; x=2 ;;
esac; done
rm -rf $D/__pycache__ $D/from_the_hairs_builder/__pycache__; say "chain 10 done, exit $x"; exit $x
