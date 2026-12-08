#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chain60.sh: one job after another, never two at once (B2330 (6)), in the order of B2347: Sal's P11 (the ring alone, lot P11a) on rough; Vince's draw 3 on
# rough; Sal's H1 (the hollow's shade) on rough. Each step waits under guard.sh inside its own script.
/tmp/mi/slot.sh /tmp/mi/p11r.sh P11a rough /tmp/pieceRing > /tmp/mi/p11a.rough.log 2>&1
rm -f /tmp/mi/vdraws.rough.done; /tmp/mi/vdraws.sh rough 3 > /tmp/mi/vdraws.rough.3.log 2>&1
/tmp/mi/slot.sh /tmp/mi/h1r.sh H1 rough > /tmp/mi/h1.rough.log 2>&1
echo d > /tmp/mi/chain60.done
