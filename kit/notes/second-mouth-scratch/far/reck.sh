#!/bin/bash
# reck.sh <tier> <trial.glb> [ticks]: a reckoning, not a row: the landed head's poses of the far frame (q91; film tick 125 from q86) carried to a trial head by
# posed_trial.py, and between.py's two counts at each tick (any skin's front behind the piece; of them with no skin's back between).
T=$1; G=$2; shift 2; cd /tmp/far
for t in ${@:-40 71 100 125}; do
  if [ $T = film ]; then B=/tmp/hd/g1.film.glb; P=/tmp/far/my/landedfilm/pose$t/plain/film.pose.json; [ $t = 125 ] && P=/tmp/far/my/treefilm/pose125/plain/film.pose.json
  else B=/tmp/hd/c2.rough.glb; P=/tmp/far/my/landedrough/pose$t/plain/rough.pose.json; fi
  [ -s $P ] || { echo "tick $t: no pose"; continue; }
  O=/tmp/far/reck.$$.$t.json; M=$(python3 -B posed_trial.py $P $B $G $O | head -1 | sed -E 's/.*greatest miss on the base ([0-9.]+) mm.*at ([0-9-]+)$/miss \1 mm, \2 points posed differently/')
  echo "tick $t ($M):"; python3 -B between.py $O | cut -c1-${CUT:-1200} | sed 's/^/   /'; rm -f $O
done
