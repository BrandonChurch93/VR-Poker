#!/usr/bin/env bash
# gj2.sh: the gate's tree /tmp/vh/join moved in place to a local merge (never pushed) of agent/head-vince be506651 (pair x placed) over the joiner's tip as origin holds it now
# (71f78d5e), the two head files of public/assets/men taken from my side (git cannot merge them: both sides changed them since 9a83d8be; mine is his with the lip's bytes laid);
# then gate5.sh with pair x (the same bytes), alone.
cd /tmp/vh/join || exit 1; L=/tmp/vh/rr/gj2; rm -f $L.done
git status --porcelain | grep -v node_modules > $L.before; git rev-parse HEAD > $L.was
git fetch -q /home/user/workspace/VR-Poker refs/remotes/origin/agent/whole-game-upper refs/heads/agent/head-vince > $L.merge.log 2>&1
git checkout -q --detach 71f78d5eeaae97edf08eca99e6c580abb4cb0d06 >> $L.merge.log 2>&1 && git -c user.name="Brandon Church" -c user.email="200545962+BrandonChurch93@users.noreply.github.com" merge -q --no-ff -X theirs -m "local merge for the gate, never pushed: agent/head-vince be506651 over agent/whole-game-upper 71f78d5e, the two head files of public/assets/men from the head's side

Co-authored-by: Perplexity <noreply@perplexity.ai>" be506651259350e4ca0e30e92c4a67f47a39b41a >> $L.merge.log 2>&1; echo "merge $?" > $L.result; git rev-parse HEAD > $L.base; git log -1 --format=%P > $L.parents; git status --porcelain | grep -v node_modules > $L.aftermerge; git ls-tree HEAD public/assets/men/ pipeline/heads/vince/tripo/built/ | grep "vince-head\." > $L.heads
git diff --stat 71f78d5eeaae97edf08eca99e6c580abb4cb0d06 HEAD -- src tests vite.config.ts config public | tail -30 > $L.diffstat
grep -q "merge 0" $L.result || { touch $L.done; exit 1; }
date -u +%H:%M:%S > /tmp/vh/rr/gate5.x2.t0
bash /tmp/vh/rr/gate5.sh x2 /dev/shm/vh/pairs/x > /tmp/vh/rr/gate5.x2.out 2>&1
date -u +%H:%M:%S > /tmp/vh/rr/gate5.x2.t1; touch $L.done
