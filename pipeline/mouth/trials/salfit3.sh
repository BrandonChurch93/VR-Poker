#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# salfit3.sh <dir> <head's commit>: as salfit2.sh, with build.sh's own handling of the recipe's pieceOptions (fit/sal.json; B3445 (3): --lowerGumMid 2): Sal's
# piece is made with them into <dir>/piece and handed to the fit of both tiers; with no option it is salfit2.sh.
cd /home/user/workspace/VR-Poker; here=pipeline/mouth; D=$1; H=$2; mkdir -p $D/out $D/piece
popts="$(python3 -c "import json,sys; print(' '.join(json.load(open(sys.argv[1])).get('pieceOptions', [])))" $here/fit/sal.json)"
[ -n "$popts" ] && python3 $here/make_piece.py $popts $D/piece > $D/piece.log 2>&1
echo "piece options: [$popts] $([ -n "$popts" ] && sha256sum $D/piece/piece.film.npz $D/piece/piece.rough.npz | cut -c1-12 | tr '\n' ' ')"
for tier in film rough; do
  python3 $here/fit_mouth.py --man sal --tier $tier --in $D/in/sal-head.$tier.glb --out $D/out/sal-head.$tier.glb --report $D/out/sal.$tier.json --from $H $([ -n "$popts" ] && echo --piece $D/piece/piece.$tier.npz) > $D/out/fit.$tier.log 2>&1 || echo FAILED $tier
  echo "sal $tier: blob $(git hash-object $D/out/sal-head.$tier.glb | cut -c1-8) sha256 $(sha256sum $D/out/sal-head.$tier.glb | cut -c1-64) $(stat -c %s $D/out/sal-head.$tier.glb) B"
done
