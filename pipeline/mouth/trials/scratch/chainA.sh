#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
while pgrep -f "ttrial.sh T1 film" > /dev/null; do sleep 3; done
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitsal9.sh /tmp/sal33/T2 /tmp/mi/sal.T2.json film
/tmp/mi/guard.sh || exit 1
/tmp/mi/ttrial.sh T2 film laugh
echo d > /tmp/mi/chainA.done
