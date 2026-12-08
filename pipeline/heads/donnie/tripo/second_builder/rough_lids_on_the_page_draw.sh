#!/bin/bash
# rough_lids_on_the_page_draw.sh DRAWER N [FRAME]: one draw of the rough lids' stills on the page (lid_edge_stills.mjs, 13.3, seed 2,
# the look at his cards unless FRAME says first) on the page tree /tmp/w/j2, with SwiftShader (swiftshader) or the machine's own GL (gl),
# then lid_edge_page.py's count of it: the row of B2013 (2) reads SwiftShader; this puts the second drawer beside it. Changes no row.
T=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; DR=${1:-swiftshader}; N=${2:-1}; FR=${3:-cards}; D=/dev/shm/rr3/lid; mkdir -p $D; O=$D/lid.rough.$FR.$DR.$N; X=; [ "$DR" = gl ] && X="xvfb-run -a"
echo "start $DR $N $FR $(TZ=America/Boise date '+%-I:%M:%S %p') j2 differ $(git -C /tmp/w/j2 status --short | wc -l) skip-worktree $(git -C /tmp/w/j2 ls-files -v | grep -c '^S')" >> $D/rough.log.txt
cd $T && $X node lid_edge_stills.mjs --root /tmp/w/j2 --out $O --head $T/donnie-head.rough.glb --tier rough --fov 13.3 --seed 2 --frame $FR --drawer $DR > $O.log 2>&1 < /dev/null; echo "stills exit $?" >> $D/rough.log.txt
python3 -B lid_edge_page.py --stills $O --root /tmp/w/j2 --out $O.count.json > $O.count.log 2>&1; echo "count exit $?" >> $D/rough.log.txt; rm -rf $T/__pycache__; echo "done $DR $N $FR" >> $D/rough.log.txt
