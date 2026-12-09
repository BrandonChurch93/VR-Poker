# usage: sh gate5-merge.sh <the join's tip, 40 letters>  (already fetched). Scratch merge, never pushed.
set -e
cd /home/user/workspace/VR-Poker
D=/tmp/look/mend/tt23
J=$1
M=$(git rev-parse agent/pipeline-sound)
test -z "$(git status --short)"
git -c gc.auto=0 checkout -q --detach $J
git -c gc.auto=0 merge --no-ff $M -m "SCRATCH, never pushed: agent/pipeline-sound $M onto the join's $J for the one whole gate (B2604 (4))" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" > $D/gate5-merge.log 2>&1 || true
git --no-pager diff --name-only --diff-filter=U > $D/gate5-merge.conflicts
cat $D/gate5-merge.conflicts | wc -l
