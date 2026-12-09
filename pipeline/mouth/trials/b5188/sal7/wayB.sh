#!/bin/bash
# B5188 (7), way B, a SCRATCH read: the record by its command on the commit it names today (the tool as committed), in the scratch worktree alone.
cd /dev/shm/wtsal || exit 1
echo "start $(date +%T) load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') MB"
python3 pipeline/mouth/bytes_record.py sal 7396dda57a3dfc869c8a2149048277dad556570c public/assets/men; echo "bytes_record exit $? $(date +%T)"
git status --short; git diff --stat | tail -2; git diff pipeline/mouth/built/bytes.json
echo d > /dev/shm/mi/sal7/wayB.done
