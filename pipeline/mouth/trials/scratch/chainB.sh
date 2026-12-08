#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
while pgrep -f "chainA.sh" > /dev/null; do sleep 3; done
g() { /tmp/mi/guard.sh || exit 1; }
g; /tmp/mi/fitsal9.sh /tmp/sal33/T3 /tmp/mi/sal.T3.json film
g; /tmp/mi/ttrial.sh T3 film laugh; echo "T3 film laugh done $(date +%T)"
g; /tmp/mi/fitsal9.sh /tmp/sal33/chk /home/user/workspace/VR-Poker/pipeline/mouth/fit/sal.json rough
for n in T1 T2 T3; do g; /tmp/mi/fitsal9.sh /tmp/sal33/$n /tmp/mi/sal.$n.json rough; done
for n in P9 T1 T2 T3; do g; /tmp/mi/ttrial.sh $n rough laugh speechWidest; echo "$n rough done $(date +%T)"; done
for n in P9 T1 T2 T3; do g; /tmp/mi/ttrial.sh $n film speechWidest; echo "$n film speech done $(date +%T)"; done
echo d > /tmp/mi/chainB.done
