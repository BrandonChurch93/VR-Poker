#!/bin/bash
# stills by tick: usage q277.sh <name> <sha> <label> <tier> <seed> <fromTick>   (carryj, detached on the sha, back to the home branch after)
cd /home/user/workspace/carryj || exit 1
N=$1; S=$2; LBL=$3; TIER=$4; SEED=$5; FROM=$6; L=/tmp/scratch/$N.log; rm -f /tmp/scratch/$N.done
fr() { df -m /home/user | tail -1 | awk '{print $4}'; }
echo "pid $$ start $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) status lines $(git status --short | wc -l) free $(fr) MB" > $L
[ "$(git status --short | wc -l)" = "0" ] || { echo "tree not clean: stop" >> $L; touch /tmp/scratch/$N.done; exit 1; }
HOME_BRANCH=$(git rev-parse --abbrev-ref HEAD)
git checkout -q --detach $S || { echo "checkout failed" >> $L; touch /tmp/scratch/$N.done; exit 1; }
echo "now HEAD $(git rev-parse HEAD) status lines $(git status --short | wc -l)" >> $L
t0=$(date +%s)
node /tmp/scratch/stills4050.mjs /tmp/scratch/stills4050/$LBL.$TIER $TIER $SEED $FROM > /tmp/scratch/$N.$TIER.txt 2>&1
echo "$LBL $TIER | exit $? | $(( $(date +%s)-t0 )) s | files $(ls /tmp/scratch/stills4050/$LBL.$TIER 2>/dev/null | wc -l) | status lines $(git status --short | wc -l) | free $(fr) MB" >> $L
git checkout -q $HOME_BRANCH
echo "END $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) branch $(git rev-parse --abbrev-ref HEAD) status lines $(git status --short | wc -l) free $(fr) MB" >> $L
touch /tmp/scratch/$N.done
