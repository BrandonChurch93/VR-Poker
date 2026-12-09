#!/bin/bash
# fit_a_trial_pair_on_a_tree_of_the_mouths.sh K TREE TAG [TIER..]: the mouth's fit of ANOTHER tree on a trial pair (B5032 (3): a
# trial is laid over the second mouth's pair, not over the standing one). TREE holds pipeline/mouth of the commit that pair stands
# on (taken out of git by `git archive COMMIT pipeline/mouth | tar -x -C TREE`; nothing of that tree is changed). For each tier:
# TREE/pipeline/mouth/fit_mouth.py --man donnie --tier T --in /dev/shm/t/K.T.glb --from trial, then TREE's teeth_nodes.py
# --material donnie_clay_teeth, as fit_a_trial_film.sh and fit_a_trial_rough.sh do on the join's tree. Writes
# /dev/shm/f/K.TAG.f.T.glb (fit), K.TAG.n.T.glb (the fitted file the page draws), K.TAG.fit.T.json, K.TAG.nodes.T.json and one line
# a tier: the raw file's sha256, the fitted file's sha256 and bytes. It judges nothing and writes nothing into any tree.
K=${1:?K}; TREE=${2:?TREE}; TAG=${3:?TAG}; shift 3; TIERS=${*:-film rough}; F=/dev/shm/f; M=$TREE/pipeline/mouth
[ -f $M/fit_mouth.py ] || { echo "no $M/fit_mouth.py"; exit 1; }
B=$(cd $M && find . -type f ! -name '*.pyc' | sort | xargs sha256sum | sha256sum | cut -c1-12)
for T in $TIERS; do
  [ -f /dev/shm/t/$K.$T.glb ] || { echo "no /dev/shm/t/$K.$T.glb"; exit 1; }
  (cd $TREE && python3 -B pipeline/mouth/fit_mouth.py --man donnie --tier $T --in /dev/shm/t/$K.$T.glb --out $F/$K.$TAG.f.$T.glb --report $F/$K.$TAG.fit.$T.json --from trial > $F/$K.$TAG.fit.$T.log 2>&1) || { echo "fit $T exit $?"; exit 1; }
  (cd $TREE && python3 -B pipeline/mouth/teeth_nodes.py $F/$K.$TAG.f.$T.glb $F/$K.$TAG.n.$T.glb --material donnie_clay_teeth --report $F/$K.$TAG.nodes.$T.json > $F/$K.$TAG.nodes.$T.log 2>&1) || { echo "nodes $T exit $?"; exit 1; }
  echo "$K $T raw $(sha256sum /dev/shm/t/$K.$T.glb | cut -c1-64) fitted $(sha256sum $F/$K.$TAG.n.$T.glb | cut -c1-64) $(wc -c < $F/$K.$TAG.n.$T.glb) B"
done
A=$(cd $M && find . -type f ! -name '*.pyc' | sort | xargs sha256sum | sha256sum | cut -c1-12)
echo "tree's pipeline/mouth before $B after $A"; find $M -name __pycache__ -prune -exec rm -rf {} \; 2>/dev/null; exit 0
