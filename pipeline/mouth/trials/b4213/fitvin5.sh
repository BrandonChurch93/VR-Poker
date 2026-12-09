#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# fitvin4.sh <outdir> <fit json> <dir of the head pair> <commit the pair is read from> <tiers...>: fitvin3.sh with the pair named (B4213 (2))
o=$1; fj=$2; IN=$3; FROM=$4; shift 4; cd ${VTOOL:-/home/user/workspace/VR-Poker}; mkdir -p $o
# a trial's recipe may name options of make_piece.py (`pieceOptions`, as build.sh reads them): the piece is then made into the trial's folder and handed to the fit
popts="$(python3 -c "import json,sys; print(' '.join(json.load(open(sys.argv[1])).get('pieceOptions', [])))" $fj)"
if [ -n "$popts" ]; then mkdir -p $o/piece; python3 pipeline/mouth/make_piece.py $popts $o/piece > $o/piece.log 2>&1 || echo "FAILED piece"; fi
for t in "$@"; do
  python3 pipeline/mouth/fit_mouth.py --man vince --tier $t --in $IN/vince-head.$t.glb --out $o/vince-head.$t.glb --report $o/vince.$t.json --from $FROM --fit $fj $([ -n "$popts" ] && echo --piece $o/piece/piece.$t.npz) > $o/fit.$t.log 2>&1 || echo "FAILED $t"
  echo "$t sha256 $(sha256sum $o/vince-head.$t.glb | cut -c1-64) blob $(git -C /home/user/workspace/VR-Poker hash-object $o/vince-head.$t.glb | cut -c1-8) $(stat -c %s $o/vince-head.$t.glb) B"
done
echo done > $o/fit.done
