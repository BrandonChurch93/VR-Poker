# c285.sh <limit> <label> <full sha> <path>
# By gh api, read only (B7302 (7)): the commits on the line of <full sha> that changed <path>, newest first (GitHub's own list by path,
# at most 30), each with its date, its parents and the first line of its message. No fetch into any clone, no checkout, nothing changed,
# nothing deleted. It refuses any path under references/approved and any picture.
LIM="$1"; LAB="$2"; SHA="$3"; PTH="$4"
REPO="repos/BrandonChurch93/VR-Poker"
FULL="/tmp/l99/c285sh.$LAB.full.txt"
if [ -e "$FULL" ]; then echo "c285.sh: label $LAB used; nothing run."; exit 3; fi
case "$PTH" in
  *references/approved*|*.png|*.jpg|*.jpeg|*.webp|*.PNG|*.JPG) echo "c285.sh: $PTH is refused (approved folder or a picture); nothing run."; exit 2 ;;
esac
{
echo "COMMITS ON THE LINE OF $SHA THAT CHANGED $PTH, newest first:"
timeout 90 gh api -X GET "$REPO/commits" -f sha="$SHA" -f path="$PTH" -f per_page=30 --jq '.[] | "   " + .sha[0:9] + " | " + .commit.committer.date + " | parents " + (.parents | map(.sha[0:9]) | join(" ")) + " | " + (.commit.message | split("\n")[0])' 2>&1
echo "rc of the read: $?"
} > "$FULL" 2>&1
N=$(wc -l < "$FULL")
echo "c285.sh: label $LAB; commit $SHA; path $PTH; lines $N."
head -n "$LIM" "$FULL" | cut -c1-300
LEFT=$((N - LIM)); [ "$LEFT" -lt 0 ] && LEFT=0
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
echo "Read only. No fetch into a clone, no checkout, nothing changed, nothing deleted. It calls nothing MET."
echo "($LEFT lines left out of $N; limit $LIM; the whole print in $FULL)"
