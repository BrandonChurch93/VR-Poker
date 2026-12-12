#!/bin/bash
# one file, one process; df first; no start under 1,640 MB
cd /home/user/wt
f="$1"; tag="$2"
free=$(df -m / | tail -1 | awk '{print $4}')
out=/dev/shm/b6717i/$tag.out.txt
echo "commit $(git rev-parse HEAD) changes $(git status --short | wc -l) free $free start $(TZ=America/Denver date '+%-I:%M:%S %p')" > $out
if [ "$free" -lt 1640 ]; then echo "NOT STARTED under 1640" >> $out; exit 0; fi
s=$(date +%s)
if [ "$f" = typecheck ]; then timeout 900 npx tsc --noEmit >> $out 2>&1; else timeout 1500 npx vitest run "$f" >> $out 2>&1; fi
echo "exit $? seconds $(( $(date +%s) - s )) free $(df -m / | tail -1 | awk '{print $4}')" >> $out
