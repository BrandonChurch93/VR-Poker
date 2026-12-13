# c275.sh <limit> <label> <mode> <full sha> [args...]
# Reads of one commit from GitHub by gh api, into /tmp/l99 alone. No fetch into any clone, no checkout, nothing changed, nothing deleted.
# modes:
#   commit                 the commit's own lines and the branches whose top it is
#   list <dir> [<dir>...]  path, git blob id and bytes of each entry of the folder at that commit
#   get <path> [...]       the text of each path into /tmp/l99/r<label>/ (slashes as __); sha256, bytes, lines
#   blob <file> [...]      the git blob id of local files (git hash-object, nothing written); <full sha> is not used
# It refuses any path under references/approved and any picture.
LIM="$1"; LAB="$2"; MODE="$3"; SHA="$4"; shift 4
REPO="repos/BrandonChurch93/VR-Poker"
FULL="/tmp/l99/c275sh.$LAB.full.txt"
if [ -e "$FULL" ]; then echo "c275.sh: label $LAB used; nothing run."; exit 3; fi
for A in "$@"; do
  case "$A" in
    *references/approved*|*.png|*.jpg|*.jpeg|*.webp|*.PNG|*.JPG) echo "c275.sh: $A is refused (approved folder or a picture); nothing run."; exit 2 ;;
  esac
done
{
case "$MODE" in
  commit)
    timeout 60 gh api "$REPO/commits/$SHA" --jq '"sha " + .sha, "author " + .commit.author.name + " " + .commit.author.date, "parents " + (.parents | map(.sha) | join(" ")), "message " + (.commit.message | split("\n")[0])' 2>&1
    echo "branches whose top it is: $(timeout 60 gh api "$REPO/commits/$SHA/branches-where-head" --jq 'map(.name) | join(", ")' 2>&1)"
    ;;
  list)
    for D in "$@"; do
      echo "FOLDER $D at $SHA:"
      timeout 60 gh api "$REPO/contents/$D?ref=$SHA" --jq '.[] | "   " + .path + " blob " + .sha + " bytes " + (.size | tostring)' 2>&1
    done
    ;;
  get)
    OUT="/tmp/l99/r$LAB"; mkdir -p "$OUT"
    for PTH in "$@"; do
      NAME=$(echo "$PTH" | sed 's#/#__#g')
      if [ -e "$OUT/$NAME" ]; then echo "   $PTH: $OUT/$NAME stands already; not read again."; continue; fi
      timeout 90 gh api "$REPO/contents/$PTH?ref=$SHA" -H "Accept: application/vnd.github.raw" > "$OUT/$NAME" 2> "$OUT/$NAME.err"
      RC=$?
      echo "   $PTH at $SHA: rc $RC; $OUT/$NAME: sha256 $(sha256sum "$OUT/$NAME" | cut -c1-12), $(wc -c < "$OUT/$NAME") bytes, $(wc -l < "$OUT/$NAME") lines; git blob $(git hash-object "$OUT/$NAME" | cut -c1-12)$( [ -s "$OUT/$NAME.err" ] && echo "; said: $(head -c 160 "$OUT/$NAME.err")")"
    done
    ;;
  blob)
    for F in "$@"; do
      echo "   $F: git blob $(git hash-object "$F"), sha256 $(sha256sum "$F" | cut -c1-12), $(wc -c < "$F") bytes"
    done
    ;;
  *) echo "c275.sh: mode $MODE unknown; nothing run." ;;
esac
} > "$FULL" 2>&1
N=$(wc -l < "$FULL")
echo "c275.sh: label $LAB; mode $MODE; commit $SHA; lines $N."
head -n "$LIM" "$FULL" | cut -c1-400
LEFT=$((N - LIM)); [ "$LEFT" -lt 0 ] && LEFT=0
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
echo "Read only. No fetch into a clone, no checkout, nothing changed, nothing deleted. It calls nothing MET."
echo "($LEFT lines left out of $N; limit $LIM; the whole print in $FULL)"
