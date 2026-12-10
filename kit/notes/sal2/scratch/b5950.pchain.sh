#!/bin/bash
# B5950 (4b): the by-parts print: twice on 675acb13 (the control: the same print twice), once on 45814ad0; then back.
cd /home/user/workspace/vr; D=/tmp/k/b5950
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/pchain.state; }
: > $D/pchain.state; [ -n "$(git status --short)" ] && { st "TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach 675acb13351239a0b3fe3e478397f75696d4b1e6; st "on 675acb13, run a before"; BW_FULL=101194,101191 bash $D/run.sh build.a; st "run a: $(tail -2 $D/parts.build.a.state | tr '\n' ' ')"
st "run b before"; BW_FULL=101194,101191 bash $D/run.sh build.b; st "run b: $(tail -2 $D/parts.build.b.state | tr '\n' ' ')"
git checkout -q --detach 45814ad022d5c2e2126e7e794cc35f14a1b822cb; st "on 45814ad0, run before"; BW_FULL=101194,101191 bash $D/run.sh base.a; st "run base: $(tail -2 $D/parts.base.a.state | tr '\n' ' ')"
git checkout -q agent/sal2-wrist-trial; st "ALL DONE tree $(git rev-parse --short=8 HEAD)"
