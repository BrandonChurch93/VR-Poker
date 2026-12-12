# c273.sh <limit> <label> <repo> <git read subcommand> [args...]
# Reads of the git store alone. No fetch, no checkout, no change of any tree, nothing deleted.
# Allowed subcommands: cat-file, ls-tree, log, diff, merge-base, rev-parse, ls-remote, show, branch.
LIM="$1"; LAB="$2"; REPO="$3"; shift 3
SUB="$1"
case "$SUB" in
  cat-file|ls-tree|log|diff|merge-base|rev-parse|ls-remote|show|branch) ;;
  *) echo "c273.sh: subcommand $SUB is not a read; nothing run."; exit 2 ;;
esac
FULL="/tmp/l99/c273sh.$LAB.full.txt"
if [ -e "$FULL" ]; then echo "c273.sh: label $LAB used; nothing run."; exit 3; fi
GIT_NO_LAZY_FETCH=1 timeout 20 git --no-optional-locks -C "$REPO" --no-pager "$@" > "$FULL" 2>&1
RC=$?
N=$(wc -l < "$FULL")
echo "c273.sh: label $LAB; repo $REPO; git $*; rc $RC; lines $N."
head -n "$LIM" "$FULL" | cut -c1-300
LEFT=$((N - LIM)); [ "$LEFT" -lt 0 ] && LEFT=0
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
echo "Read of the git store only. No fetch, no checkout, nothing changed, nothing deleted. It calls nothing MET."
echo "($LEFT lines left out of $N; limit $LIM; the whole print in $FULL)"
