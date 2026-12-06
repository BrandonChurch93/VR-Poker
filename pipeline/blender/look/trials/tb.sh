#!/bin/bash
# A trial build in its own tree, so that the repo's sal.json is never touched and several can run side by side.
#   bash pipeline/blender/look/trials/tb.sh <tag> [BASE=<a sal.json to start from>] 'path=json' ...     A work file (head_builder_ten).
# The tree holds copies of pipeline/blender/look and of sal.json with the edits; the head goes to out/work/h10/<tag>/.
set -e
T=$1; shift
BASE=""; case "${1:-}" in BASE=*) BASE="${1#BASE=}"; shift;; esac
R=$(pwd); TR=out/work/h10/trees/$T
rm -rf $TR out/work/h10/$T; mkdir -p $TR/pipeline/blender/look $TR/pipeline/blender/sal $TR/config
cp pipeline/blender/look/*.py pipeline/blender/look/*.json $TR/pipeline/blender/look/
cp config/look.json $TR/config/; ln -s $R/.tools $TR/.tools
if [ -z "$BASE" ]; then git show HEAD:pipeline/blender/sal/sal.json > $TR/base.json; BASE=$TR/base.json; fi
python3 pipeline/blender/look/trials/setop.py "$BASE" $TR/pipeline/blender/sal/sal.json "$@"
S=$(date +%s)
LOOK_DUMP=out/work/h10/$T.npz .tools/blender/blender --background --factory-startup --python $TR/pipeline/blender/look/build_head.py -- config/showcase.json Sal ict_facekit out/work/h10/$T ${STILLS:+--stills=$STILLS} --through --export > out/work/h10/$T.log 2>&1 || { echo "$T BUILD FAILED"; tail -5 out/work/h10/$T.log; exit 1; }
echo "$T built in $(( $(date +%s) - S )) s: $(sha256sum out/work/h10/$T/sal-head.film.glb | cut -c1-16) $(sha256sum out/work/h10/$T/sal-head.rough.glb | cut -c1-16) $(python3 -c "
import json; r=json.load(open('out/work/h10/$T/record.json')); print([(e['head_points']) for e in r['exports']])")"
