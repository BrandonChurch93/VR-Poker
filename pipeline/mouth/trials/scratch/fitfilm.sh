#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# fitfilm.sh <name> : film alone, fit /tmp/mi/sal<name>.json -> /tmp/sal/<name>
n=$1; o=/tmp/sal/$n; cd /home/user/workspace/VR-Poker; mkdir -p $o
python3 pipeline/mouth/fit_mouth.py --man sal --tier ${2:-film} --in /tmp/sal24/sal-head.${2:-film}.glb --out $o/sal-head.${2:-film}.glb --report $o/sal.${2:-film}.json --from 4f4646b9a376c560af22628c0aa10d77237d09f3 --fit /tmp/mi/sal$n.json > $o/fit.${2:-film}.log 2>&1 || echo "FAILED $n"
echo done > $o/fit.done
