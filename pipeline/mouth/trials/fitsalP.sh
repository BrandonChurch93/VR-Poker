#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# fitsalP.sh <outdir> [fit json] : a pair of Sal's head (env SALIN: the folder of the pair; SALFROM: its commit) fitted into outdir, both tiers.
# Mended at B2861 (2): the fit's `pieceOptions` (fit/sal.json or the fit json named) are handed to make_piece.py and the piece made is handed to
# fit_mouth.py with --piece, as build.sh does. Until this mend no --piece was handed, so every kind of the L series was fitted with the piece of no option.
# Env SALPIECE="--tongueRound --tongueGroove" (or "none") overrules the fit's own list for a trial.
o=$1; fj=${2:-}; cd /home/user/workspace/VR-Poker; mkdir -p $o
popts="$(python3 -c "import json,sys; print(' '.join(json.load(open(sys.argv[1])).get('pieceOptions', [])))" "${fj:-pipeline/mouth/fit/sal.json}")"
[ -n "${SALPIECE:-}" ] && popts="$SALPIECE"; [ "$popts" = none ] && popts=""
if [ -n "$popts" ]; then mkdir -p $o/piece; python3 pipeline/mouth/make_piece.py $popts $o/piece > /dev/null; fi
echo "piece options: ${popts:-none}"
for t in rough film; do
  python3 pipeline/mouth/fit_mouth.py --man sal --tier $t --in ${SALIN:-/tmp/sal26}/sal-head.$t.glb --out $o/sal-head.$t.glb --report $o/sal.$t.json --from ${SALFROM:-e8ca54427134d08acafa18dc8fdceb858c0d6985} ${fj:+--fit $fj} $([ -n "$popts" ] && echo --piece $o/piece/piece.$t.npz) > $o/fit.$t.log 2>&1 || echo "FAILED $t"
  echo "$t $(sha256sum $o/sal-head.$t.glb | cut -c1-64) $(stat -c %s $o/sal-head.$t.glb)"
done
rm -rf $o/piece; echo done > $o/fit.done
