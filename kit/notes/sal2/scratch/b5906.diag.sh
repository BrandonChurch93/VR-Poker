#!/bin/bash
cd /home/user/workspace/vr; D=/tmp/k/b5906; D5=/tmp/k/b5825
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(df -m / | tail -1 | awk '{print $4}') $(now)" >> $D/diag.state; }
: > $D/diag.state; st "start $(git rev-parse --short=8 HEAD)"
git checkout -q --detach 45814ad022d5c2e2126e7e794cc35f14a1b822cb; st "on the build $(git rev-parse --short=8 HEAD)"
KM_DIAG=1 KM_MODE=abs KABSN=0 KM_SEEDS=7,3 KM_TIERS=rough bash $D5/away.sh d06; cp $D5/away.d06.log $D/diag.log; st "diag nights 7,3 on the build"
git checkout -q agent/sal2-wrist-trial; st "DONE $(git rev-parse --short=8 HEAD)"
