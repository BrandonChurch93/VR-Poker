#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# toolcheck.sh <man> <readAt commit> <from commit>: B3056 (1)(a): the trials' fit_mouth.py and make_piece.py laid over the join's pipeline/mouth (73c7af6b8, in
# /tmp/jt), run on a man's inputs as the join holds them and as tests/pipeline.mouth.bytes.test.ts builds him (fit_mouth.py with no --piece, then teeth_nodes.py
# when his fit names teethNodes); prints each file's sha256 beside the record's `out` in pipeline/mouth/built/bytes.json.
man=$1; at=$2; from=$3; W=/home/user/workspace/VR-Poker; cd /tmp/jt; mkdir -p o
for t in rough film; do
  git -C $W show $at:public/assets/men/$man-head.$t.glb > o/$man-head.$t.glb
  PYTHONDONTWRITEBYTECODE=1 python3 pipeline/mouth/fit_mouth.py --man $man --tier $t --in o/$man-head.$t.glb --out o/$man.fitted.$t.glb --report o/$man.report.$t.json --from $from > o/$man.log.$t.txt 2>&1; rc=$?
  built=o/$man.fitted.$t.glb
  tn=$(python3 -c "import json,sys; print(json.load(open('pipeline/mouth/fit/$man.json')).get('teethNodes',''))")
  if [ $rc = 0 ] && [ -n "$tn" ]; then PYTHONDONTWRITEBYTECODE=1 python3 pipeline/mouth/teeth_nodes.py o/$man.fitted.$t.glb o/$man.nodes.$t.glb --material "$tn" --report o/$man.nodes.$t.json >> o/$man.log.$t.txt 2>&1; rc=$?; built=o/$man.nodes.$t.glb; fi
  rec=$(python3 -c "import json; print(json.load(open('pipeline/mouth/built/bytes.json'))['men']['$man']['$t']['out'])")
  echo "$man $t: tool exit $rc; in $(sha256sum o/$man-head.$t.glb | cut -c1-16); built $([ -f $built ] && sha256sum $built | cut -c1-64 || echo none) $([ -f $built ] && stat -c %s $built) B; the record's out $rec; $([ -f $built ] && [ "$(sha256sum $built | cut -c1-64)" = "$rec" ] && echo SAME || echo OTHER)"
  [ $rc = 0 ] || tail -3 o/$man.log.$t.txt
done
echo d > /tmp/mi/toolcheck.done
