#!/bin/bash
cd /home/user/workspace/vr; D=/tmp/k/b5906; D5=/tmp/k/b5825
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/lay.state; }
: > $D/lay.state; st "start $(git rev-parse --short=8 HEAD)"
git checkout -q --detach 8c675a5888c601e8617d6b9acb5fde34d10e7dfa; st "on the lay $(git rev-parse --short=8 HEAD)"
KM_MODE=abs KABSN=0 KM_SEEDS=12,14,7 KM_TIERS=rough,film bash $D5/away.sh l06a; cp $D5/away.l06a.log $D/lay.a.log; st "nights 12,14,7 on the lay"
KM_MODE=abs KABSN=0 KM_SEEDS=3,11,13 KM_TIERS=rough,film bash $D5/away.sh l06b; cp $D5/away.l06b.log $D/lay.b.log; st "nights 3,11,13 on the lay"
git checkout -q agent/sal2-wrist-trial; st "DONE $(git rev-parse --short=8 HEAD)"
