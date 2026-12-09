set -e
cd /home/user/workspace/VR-Poker
BASE=42ff60abf6e317f16c8ed28a74561535511426d9
test -z "$(pgrep -x git)"
test -z "$(git status --short)"
test "$(git rev-parse HEAD)" = "$(cat /tmp/look/mend/b3616/set.tip)"
test "$(cat /tmp/look/mend/b3616/set.exit)" = 0
test "$(cat /tmp/look/mend/b3616/tools.exit)" = 0
test "$(cat /tmp/look/mend/b3616/tsc.exit)" = 0
git -c gc.auto=0 fetch -q origin main
NOW=$(git rev-parse FETCH_HEAD)
echo "main now $NOW"
NAMES=$(git --no-pager diff --name-only $BASE $NOW)
echo "names: $NAMES"
for n in $NAMES; do case "$n" in kit/CLOCK.json|kit/PROGRESS.md) ;; *) echo "OTHER NAME $n: the set again"; exit 7;; esac; done
if [ "$NOW" != "$BASE" ]; then git -c gc.auto=0 merge -q --no-ff FETCH_HEAD -m "Merge remote-tracking branch 'origin/main' into agent/pipeline-sound" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>"; fi
git merge-base --is-ancestor $NOW HEAD
git --no-pager status --short | head -3
git -c gc.auto=0 push -q origin HEAD:agent/pipeline-sound
git ls-remote origin refs/heads/agent/pipeline-sound
git --no-pager log --oneline -8
TZ=America/Boise date '+%-I:%M:%S %p MT'
