#!/bin/bash
# usage: q398.sh <sha> <name>   `npm run -s men:holds` on the sha in carryj; the made files copied out; the tree restored
SHA=$(git -C /home/user/workspace/VR-Poker rev-parse $1); N=$2; rm -f /tmp/scratch/$N.done
cd /home/user/workspace/carryj || exit 1
L=/tmp/scratch/$N.log; O=/tmp/scratch/$N; mkdir -p $O/made
fr() { df -m /home/user | tail -1 | awk '{print $4}'; }
echo "start $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) status lines $(git status --short | wc -l) free $(fr) MB pid $$" > $L
[ "$(git status --short | wc -l)" = "0" ] || { echo "tree not clean: stop" >> $L; touch /tmp/scratch/$N.done; exit 1; }
BR=$(git rev-parse --abbrev-ref HEAD)
git checkout -q --detach $SHA >> $L 2>&1
if [ "$(git rev-parse HEAD)" = "$SHA" ]; then
  echo "now HEAD $(git rev-parse HEAD) status lines $(git status --short | wc -l) | donnie rough head $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-16)" >> $L
  t0=$(date +%s)
  npm run -s men:holds > $O/holds.txt 2>&1; echo "men:holds | exit $? | $(( $(date +%s)-t0 )) s | lines $(wc -l < $O/holds.txt) | free $(fr) MB" >> $L
  git status --short > $O/status.txt; echo "status after the command: $(wc -l < $O/status.txt) lines" >> $L
  while read -r st p; do mkdir -p "$O/made/$(dirname "$p")"; cp "$p" "$O/made/$p"; [ "$st" = "??" ] && rm -f "$p"; done < $O/status.txt
  git checkout -q -- . >> $L 2>&1
  echo "restored: status lines $(git status --short | wc -l)" >> $L
else echo "not on the sha: stop" >> $L; fi
git checkout -q $BR >> $L 2>&1
echo "END $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) branch $(git rev-parse --abbrev-ref HEAD) status lines $(git status --short | wc -l) free $(fr) MB" >> $L
touch /tmp/scratch/$N.done
