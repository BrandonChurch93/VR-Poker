#!/bin/bash
# trial z2's fitted files (not landed) at the carried hold, the page's closed smile and at rest, from the seat, 26.3, gl, both
# tiers; and the standing rough at rest (the other standing stills are on hand): B4605 bar (4)
cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo || exit 1
bash second_builder/stills_by_jobs.sh /dev/shm/g/z2.jobs.txt /dev/shm/rr3/w 4643
