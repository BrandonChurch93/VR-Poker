#!/bin/bash
# trial z2 (trial z1's NORMAL rows of the two smile shapes held as floats; B4605 bar (3)): the join's fit_mouth.py on both tiers,
# then the join's teeth_nodes.py with NORMAL carried (second_builder/teeth_nodes_carrying_normals.py: three lines changed in
# memory; a TRIAL alone), then what the pass did to the rows (shape_normals_after_the_fit.py). Writes /dev/shm/f/z2.* and
# /dev/shm/g/z2.*; it changes nothing in either tree.
T=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; F=/dev/shm/f; K=z2
for t in film rough; do
  cd /tmp/w/jn || exit 1
  python3 -B pipeline/mouth/fit_mouth.py --man donnie --tier $t --in /dev/shm/t/$K.$t.glb --out $F/$K.f.$t.glb --report $F/$K.fit.$t.json --from trial > $F/$K.fit.$t.log 2>&1 || { echo "fit $t exit $?" >> /dev/shm/g/$K.fit.txt; exit 1; }
  cd $T || exit 1
  python3 -B second_builder/teeth_nodes_carrying_normals.py --join /tmp/w/jn $F/$K.f.$t.glb $F/$K.n.$t.glb --material donnie_clay_teeth --report $F/$K.nodes.$t.json --changes $F/$K.nodes.changes.$t.json > $F/$K.nodes.$t.log 2>&1 || { echo "nodes $t exit $?" >> /dev/shm/g/$K.fit.txt; exit 1; }
  python3 -B second_builder/shape_normals_after_the_fit.py --raw /dev/shm/t/$K.$t.glb --fitted $F/$K.n.$t.glb --standing-fitted $F/w7.n.$t.glb --shapes mouthSmileLeft,mouthSmileRight --says "trial z2 (not landed): the raw trial against its fitted file (the join's fit_mouth.py, then the join's teeth_nodes.py with NORMAL carried by second_builder/teeth_nodes_carrying_normals.py)" --out /dev/shm/g/$K.normals_after_the_fit.$t.json > /dev/shm/g/$K.normals_after_the_fit.$t.txt 2>&1
  rm -rf __pycache__ second_builder/__pycache__
  echo "$K $t raw $(sha256sum /dev/shm/t/$K.$t.glb | cut -c1-8) fitted $(sha256sum $F/$K.n.$t.glb | cut -c1-8) $(wc -c < $F/$K.n.$t.glb) B; join tree differ $(git -C /tmp/w/jn status --short | wc -l) skip-worktree $(git -C /tmp/w/jn ls-files -v | grep -c '^S'); my tree differ $(git -C $T status --short | wc -l)" >> /dev/shm/g/$K.fit.txt
done
