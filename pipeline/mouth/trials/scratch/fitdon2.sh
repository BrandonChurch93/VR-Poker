#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# fitdon2.sh <outdir> <fit json> <tiers...> : Donnie's pair 20fb5d52 fitted
o=$1; fj=$2; shift 2; cd /home/user/workspace/VR-Poker; mkdir -p $o
for t in "$@"; do
  python3 pipeline/mouth/fit_mouth.py --man donnie --tier $t --in /tmp/don29/donnie-head.$t.glb --out $o/donnie-head.$t.glb --report $o/donnie.$t.json --from 20fb5d5235568f21e13fbc65d671ea8fff1a055a --fit $fj > $o/fit.$t.log 2>&1 || echo "FAILED $t"
  echo "$t $(sha256sum $o/donnie-head.$t.glb | cut -c1-64) $(stat -c %s $o/donnie-head.$t.glb)"
done
echo done > $o/fit.$1.done
