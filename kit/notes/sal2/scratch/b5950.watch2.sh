#!/bin/bash
# waits for the end of the table's group, a stop, or a red file that was not red on 45814ad0
EXP="table.keysend|table.fansteps|table.loosesteps"
until grep -q "STOP\|ALL DONE" /tmp/k/b5950/lay.state || grep -v " exit 0 " /tmp/k/b5950/l.table.txt | grep -qvE "$EXP"; do sleep 20; done
TZ=America/Boise date '+%-I:%M:%S %p'; df -m / | tail -1 | awk '{print $4}'; wc -l < /tmp/k/b5950/l.table.txt; grep -v " exit 0 " /tmp/k/b5950/l.table.txt | cut -c1-220; tail -3 /tmp/k/b5950/lay.state
