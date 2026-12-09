#!/usr/bin/env bash
# gj.sh: lead's B4239 (2): after the gate that runs, the gate's tree /tmp/vh/join is moved in place to a local merge (never pushed) of agent/head-vince 957e0f25 over the joiner's
# tip as origin holds it (ee6cb979, which stands over baecaeab), the two head files taken from the join's side; then gate5.sh with pair x (the candidate's lips, the 67 mm stick), alone.
until [ -e /tmp/vh/rr/fb.done ]; do sleep 5; done
cd /tmp/vh/join || exit 1; L=/tmp/vh/rr/gj
git status --porcelain | grep -v node_modules > $L.before; git rev-parse HEAD > $L.was
git checkout -q --detach ee6cb97979fafde07526708a0fcfd5392bf06b7d > $L.merge.log 2>&1 && git -c user.name="Brandon Church" -c user.email="200545962+BrandonChurch93@users.noreply.github.com" merge -q --no-ff -X ours -m "local merge for the gate, never pushed: agent/head-vince 957e0f25 over agent/whole-game-upper ee6cb979, the two head files of public/assets/men from the join's side

Co-authored-by: Perplexity <noreply@perplexity.ai>" 957e0f25ae4879ab093fb46fdacecaf6fccfa2a1 >> $L.merge.log 2>&1; echo "merge $?" > $L.result; git rev-parse HEAD > $L.base; git log -1 --format=%P > $L.parents; git status --porcelain | grep -v node_modules > $L.aftermerge; git ls-tree HEAD public/assets/men/ | grep vince-head > $L.heads
grep -q "merge 0" $L.result || { touch $L.done; exit 1; }
date -u +%H:%M:%S > /tmp/vh/rr/gate5.x.t0
bash /tmp/vh/rr/gate5.sh x /dev/shm/vh/pairs/x > /tmp/vh/rr/gate5.x.out 2>&1
date -u +%H:%M:%S > /tmp/vh/rr/gate5.x.t1; touch $L.done
