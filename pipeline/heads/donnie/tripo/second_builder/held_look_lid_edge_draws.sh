#!/bin/bash
# the lids' held look from the seat at 26.3 (the row of B1824 (2)): the film head and its whole-ball marked copy (a counting copy in
# /dev/shm, never a head file), each drawn by ring_still.mjs on the page tree /tmp/w/j2 (3ee7ed37), SwiftShader as the reading was;
# then lid_edge.py --step 1.3 prints the edges. held_look_lid_edge_draws.sh TIER [MARKS_AS_IN.glb]: rough's disc holds no point under
# the pupil's luma, so its marks are taken at the points an older rough of the same ball points names (pupil_mark.py --marks-as-in).
T=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; TIER=${1:-film}; R=/dev/shm/rr3/held; cd $T || exit 1
echo "start $TIER $(TZ=America/Boise date '+%-I:%M:%S %p') j2 differ $(git -C /tmp/w/j2 status --short | wc -l) skip-worktree $(git -C /tmp/w/j2 ls-files -v | grep -c '^S')" >> $R/log.txt
python3 -B pupil_mark.py mark --glb $T/donnie-head.$TIER.glb --out $R/wb.$TIER.glb --whole-ball --pupil magenta ${2:+--marks-as-in $2} --report $R/wb.$TIER.json > $R/mark.$TIER.log 2>&1; echo "mark exit $?" >> $R/log.txt
for n in n26:$T/donnie-head.$TIER.glb wb26:$R/wb.$TIER.glb; do
  node ring_still.mjs --root /tmp/w/j2 --tier $TIER --head ${n#*:} --out $R/${n%%:*}.$TIER.png --place 0,1.25,0.898 --aim 0.827,1.26,0 --fov 26.3 --look 0,1.25,0.898 --px 1280,720 > $R/${n%%:*}.$TIER.log 2>&1 < /dev/null
  echo "${n%%:*} exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/log.txt
done
python3 -B lid_edge.py $R/n26.$TIER.png $R/wb26.$TIER.png --mark-report $R/wb.$TIER.json --step 1.3 --report $R/edge.$TIER.json > $R/edge.$TIER.log 2>&1; echo "edge exit $?" >> $R/log.txt
rm -rf $T/__pycache__; echo "done $TIER" >> $R/log.txt
