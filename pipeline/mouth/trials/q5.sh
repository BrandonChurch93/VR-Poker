#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q5.sh: after q3b.sh: Sal's trial T5 on rough (T4 + the lower row's back shade): fit, then plain and mask stills of the laugh and the widest speech
while [ ! -f /tmp/mi/q4.done ]; do sleep 5; done
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitsal9.sh /tmp/sal33/T5 /tmp/mi/sal.T5.json rough
/tmp/mi/guard.sh || exit 1
/tmp/mi/ttrial.sh T5 rough laugh speechWidest
echo d > /tmp/mi/q5.done
