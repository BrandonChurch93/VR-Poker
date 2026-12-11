#!/bin/bash
until grep -q "STOP\|ALL DONE" /tmp/k/b5981/g.state || grep -qv " exit 0 " /tmp/k/b5981/g.rows.txt; do sleep 20; done
TZ=America/Boise date '+%-I:%M:%S %p'; df -m / | tail -1 | awk '{print $4}'; wc -l < /tmp/k/b5981/g.rows.txt; grep -v " exit 0 " /tmp/k/b5981/g.rows.txt | cut -c1-220; tail -3 /tmp/k/b5981/g.state
