#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chain7.sh: after chain6: the rows on 402ebbc50 with P12T3 (rough, then film) and bar 1 for Sal on P12T3 (one draw a tier, B2364 (5)); stops drawing under 1,000 MB free (B2364 (8)).
while [ ! -f /tmp/mi/chain6.done ]; do sleep 3; done
disk() { [ $(df -m /tmp | tail -n 1 | awk '{print $4}') -ge 1000 ] || { echo "STOPPED: under 1,000 MB free before $1"; echo d > /tmp/mi/chain7.done; exit 1; }; }
disk rows.rough; /tmp/mi/slot.sh /tmp/mi/j34rows.sh P12T3 rough > /tmp/mi/j34rows.P12T3.rough.log 2>&1
disk bar1.rough; /tmp/mi/slot.sh /tmp/mi/sface.sh rough /tmp/sal402f/P12T3 /tmp/mouth-proof/sal402/P12T3fb seat,front,left34,right34 rest smile laugh speechWidest > /tmp/mi/sface.P12T3.rough.log 2>&1
echo d > /tmp/mi/chain7a.done
disk rows.film; /tmp/mi/slot.sh /tmp/mi/j34rows.sh P12T3 film > /tmp/mi/j34rows.P12T3.film.log 2>&1
disk bar1.film; /tmp/mi/slot.sh /tmp/mi/sface.sh film /tmp/sal402f/P12T3 /tmp/mouth-proof/sal402/P12T3fb seat,front,left34,right34 rest smile laugh speechWidest > /tmp/mi/sface.P12T3.film.log 2>&1
echo d > /tmp/mi/chain7.done
