#!/bin/bash
# all draws of the sheet: the base's first (45814ad0 detached), then the build's (675acb13 detached); one Chromium at a time, 10 s between; stop under 1,400 MB
cd /home/user/workspace/vr; S=/tmp/k/b5942/sheet
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
echo "START disk $(disk) $(now)" > $S/draws.state
for kind in base build; do
  [ -n "$(git status --short)" ] && { echo "TREE NOT EMPTY, stopped" >> $S/draws.state; exit 1; }
  if [ $kind = base ]; then git checkout -q --detach 45814ad022d5c2e2126e7e794cc35f14a1b822cb; else git checkout -q --detach 675acb13351239a0b3fe3e478397f75696d4b1e6; fi
  echo "$kind: tree $(git rev-parse --short=8 HEAD) $(now)" >> $S/draws.state
  grep "^${kind}_" $S/draws.txt | while read name tier; do
    [ "$(disk)" -lt 1400 ] && { echo "STOP: disk $(disk) under 1,400" >> $S/draws.state; break; }
    [ -f /tmp/k/b5942/d/$name/$tier.age29.png ] && { echo "$name already drawn" >> $S/draws.state; continue; }
    bash $S/one.sh $name $tier </dev/null
    echo "$name disk before $(head -1 /tmp/k/b5942/d/$name.log | sed -E 's/.*disk ([0-9]+) MB.*/\1/') $(tail -1 /tmp/k/b5942/d/$name.log)" >> $S/draws.state
    sleep 10
  done
done
git checkout -q agent/sal2-wrist-trial
echo "ALL DONE tree $(git rev-parse --short=8 HEAD) status $(git status --short | wc -l) disk $(disk) $(now)" >> $S/draws.state
