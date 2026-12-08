#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q19.sh: after q18b.sh: Vince's trials WS5 and WS6 on rough (fit, C5.05's row, the row split by part)
while [ ! -f /tmp/mi/q18.done ]; do sleep 5; done
for n in WS5 WS6; do
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitvin2.sh /tmp/vin33/$n /tmp/mi/vince.$n.json rough
/tmp/mi/guard.sh || exit 1
/tmp/mi/c505.sh $n /tmp/vin33/$n/vince-head.rough.glb
python3 /tmp/mi/c505parts.py /tmp/mouth-proof/vin31/$n
echo d > /tmp/mi/q19.$n.done
done
echo d > /tmp/mi/q19.done
