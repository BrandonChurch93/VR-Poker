#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# slot.sh <command...>: runs one thing between two steps of q30.sh: sets hold.draw, waits until no step of the queue is busy (draw.busy), runs the
# command under guard.sh, lets the hold go. One slot at a time (slot.busy). B2935 (4): the lock is taken off on any exit (trap), and a lock whose
# holder (the pid written in it) is no longer alive is taken as free, so a chain that is stopped leaves nothing behind for the next to wait on.
free() { [ ! -f /tmp/mi/slot.busy ] || ! kill -0 "$(cat /tmp/mi/slot.busy 2>/dev/null)" 2>/dev/null; }
until free; do sleep 5; done; echo $$ > /tmp/mi/slot.busy
trap 'rm -f /tmp/mi/hold.draw /tmp/mi/slot.busy' EXIT; trap 'exit 143' TERM INT HUP
echo h > /tmp/mi/hold.draw
while [ -f /tmp/mi/draw.busy ]; do sleep 5; done
sleep 6; while [ -f /tmp/mi/draw.busy ]; do sleep 5; done
/tmp/mi/guard.sh && "$@"
