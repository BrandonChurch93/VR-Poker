#!/bin/bash
# m1chain.sh: the runs on the scratch build of M1, one after another, one process at a time.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
[ "$(df -m /home/user | tail -1 | awk '{print $4}')" -gt 700 ] || exit 1
/tmp/keysa/runb.sh cost.m1 probe; echo "cost done $(TZ=America/Denver date '+%-I:%M:%S %p') status $(git status --short | wc -l)" >> /tmp/keysa/m1chain.status
ZZ_MODE=card /tmp/keysa/pile3.sh; echo "card done $(TZ=America/Denver date '+%-I:%M:%S %p') status $(git status --short | wc -l)" >> /tmp/keysa/m1chain.status
/tmp/hand/group.sh 1e869541c451afcca18478b3763ef4a2e70cee47 /home/user/see/b6273; git checkout -q scratch/keysa
echo "group done $(TZ=America/Denver date '+%-I:%M:%S %p') status $(git status --short | wc -l) head $(git rev-parse --short=8 HEAD)" >> /tmp/keysa/m1chain.status; touch /tmp/keysa/m1chain.done
