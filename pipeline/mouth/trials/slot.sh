#!/bin/bash
# slot.sh <command...>: runs one thing between two steps of q30.sh: sets hold.draw, waits until no step of the queue is busy (draw.busy), runs the
# command under guard.sh, lets the hold go. One slot at a time (slot.busy).
while [ -f /tmp/mi/slot.busy ]; do sleep 5; done; echo b > /tmp/mi/slot.busy
echo h > /tmp/mi/hold.draw
while [ -f /tmp/mi/draw.busy ]; do sleep 5; done
sleep 6; while [ -f /tmp/mi/draw.busy ]; do sleep 5; done
/tmp/mi/guard.sh && "$@"
rm -f /tmp/mi/hold.draw /tmp/mi/slot.busy
