#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# fitsal9p.sh <outdir> <fit json> <piece dir> <tiers...> : Sal's pair of 9b9243fd7 (/tmp/sal9b) fitted with a trial fit and a trial piece (make_piece.py <piece dir> --tongueRound)
o=$1; fj=$2; pd=$3; shift 3; cd /home/user/workspace/VR-Poker; mkdir -p $o
for t in "$@"; do
  python3 pipeline/mouth/fit_mouth.py --man sal --tier $t --in /tmp/sal9b/sal-head.$t.glb --out $o/sal-head.$t.glb --report $o/sal.$t.json --from 9b9243fd74841d8e4f0d35f4d9cc59ac2828f61c --fit $fj --piece $pd/piece.$t.npz > $o/fit.$t.log 2>&1 || echo "FAILED $t"
  echo "$t $(sha256sum $o/sal-head.$t.glb | cut -c1-64) $(stat -c %s $o/sal-head.$t.glb)"
done
echo done > $o/fit.done
