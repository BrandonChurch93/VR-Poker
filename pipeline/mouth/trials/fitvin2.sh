#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# fitvin.sh <outdir> <fit json> <tiers...> : Vince's pair 69630091 fitted into outdir
o=$1; fj=$2; shift 2; cd /home/user/workspace/VR-Poker; mkdir -p $o
for t in "$@"; do
  python3 pipeline/mouth/fit_mouth.py --man vince --tier $t --in /tmp/vin29/vince-head.$t.glb --out $o/vince-head.$t.glb --report $o/vince.$t.json --from a291090d6d1d0217106253d2d574cb394bd8d70d --fit $fj > $o/fit.$t.log 2>&1 || echo "FAILED $t"
  echo "$t $(sha256sum $o/vince-head.$t.glb | cut -c1-64) $(stat -c %s $o/vince-head.$t.glb)"
done
echo done > $o/fit.done
