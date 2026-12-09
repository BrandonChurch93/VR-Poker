#!/usr/bin/env bash
# chain1.sh: after the landing: the look for B4232 (seat.sh on the placed pair), then the fold's second trial (fb.sh), each alone.
bash /tmp/vh/rr/seat.sh wk /dev/shm/vh/pairs/wk > /tmp/vh/rr/seat.wk.out 2>&1
touch /tmp/vh/rr/land.go
bash /tmp/vh/rr/fb.sh
