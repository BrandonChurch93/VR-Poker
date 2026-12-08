#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# killq30.sh: B2303 (5): the piece's seams are mended before the far sheet, so q30.sh is stopped when its first rough draw (far sheet and blue body, four faces) is in.
# It holds the queue at the gate from the last face on, stops it there, and lets the hold go if no slot stands.
while ! grep -q "^STEP draw 1 rough rest" /tmp/mi/q30.log; do sleep 3; done
while [ ! -f /tmp/mi/q30.draw.rough.1.done ]; do echo h > /tmp/mi/hold.draw; sleep 2; done
echo h > /tmp/mi/hold.draw; sleep 3; pkill -f "q30.sh"; rm -f /tmp/mi/draw.busy; echo i > /tmp/mi/draw.idle
[ -f /tmp/mi/slot.busy ] || rm -f /tmp/mi/hold.draw
echo "q30 stopped at $(date +%H:%M:%S)"; echo d > /tmp/mi/q30.killed
