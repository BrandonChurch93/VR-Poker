#!/bin/bash
# B5942 (3): the control (the print twice on 675acb13), then once on 45814ad0; the tree back to rest.
cd /home/user/workspace/vr; D=/tmp/k/b5942
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(df -m / | tail -1 | awk '{print $4}') $(now)" >> $D/chain.state; }
floor() { [ "$(df -m / | tail -1 | awk '{print $4}')" -lt 1400 ] && { st "STOP: disk under 1,400"; git checkout -q agent/sal2-wrist-trial; exit 1; }; }
st "start"
git checkout -q --detach 675acb13351239a0b3fe3e478397f75696d4b1e6; st "on $(git rev-parse --short=8 HEAD)"
floor; bash $D/run.sh build.a; st "build.a $(tail -2 $D/part.build.a.state | head -1)"
floor; bash $D/run.sh build.b; st "build.b $(tail -2 $D/part.build.b.state | head -1)"
git checkout -q --detach 45814ad022d5c2e2126e7e794cc35f14a1b822cb; st "on $(git rev-parse --short=8 HEAD)"
floor; bash $D/run.sh base.a; st "base.a $(tail -2 $D/part.base.a.state | head -1)"
git checkout -q agent/sal2-wrist-trial; st "DONE $(git rev-parse --short=8 HEAD)"
