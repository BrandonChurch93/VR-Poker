#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chain61.sh: one job after another (B2330 (6)): Vince's draws 2 and 3 on rough (vdraws.sh waits until the slot of Sal's P11 is free), then Sal's H1 on rough.
/tmp/mi/vdraws.sh rough 2 3 > /tmp/mi/vdraws.rough.23.log 2>&1
/tmp/mi/slot.sh /tmp/mi/h1r.sh H1 rough > /tmp/mi/h1.rough.log 2>&1
echo d > /tmp/mi/chain61.done
