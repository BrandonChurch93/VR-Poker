#!/bin/bash
# c152.sh <worklist|workdelete|tsclist|tscdelete> <stdout limit> <clone> <the named tip, 40 hex> <the pushed list file, or - > <full print file>
# B6764 rulings 1 and 2. It writes ONE file, the full print (text, small). No work file on disk: lists are held in memory.
# worklist:   every regular file directly in /tmp/r69/c150w (the work files c150.sh wrote), with size and sha256. Deletes nothing.
# workdelete: deletes those files and no other. Guard: the list file given must be the worklist print AND its bytes must stand in
#             origin's tip's tree (so the list was pushed first); a file goes only if the list names it with the size it has now.
#             The folder itself is left standing.
# tsclist:    every regular file under /tmp/tsc9 (links not followed: its node_modules is a link) whose bytes
#             (git hash-object --no-filters) stand in BOTH trees, the named tip's and origin's tip's. Deletes nothing.
#             Left always: a glb, a picture (png jpg jpeg webp), a file of 0 bytes, a file whose bytes are not in both trees.
#             It also names every tool of mine (py sh mjs js cjs at depth 3 or less under /tmp, not wtJ, wt26, tsc9, not this tool)
#             that holds the text "tsc9".
# tscdelete:  the same walk again; a file goes only if (1) its bytes stand in both trees, (2) the pushed list (bytes in origin's
#             tip's tree) names that path with that blob id, (3) its blob id read again just before the rm is that id.
#             If any tool of mine names tsc9, NOTHING is deleted and it says so. No folder is removed.
# In every mode first: git ls-remote must show origin's branch, and the named tip must be it or an ancestor of it. Else it stops.
export LC_ALL=C
MODE=$1; LIM=$2; CL=$3; TIP=$4; LISTF=$5; FULL=$6
W=/tmp/r69/c150w; TS=/tmp/tsc9
: > "$FULL"
say() { echo "$1" >> "$FULL"; }
fin() { T=$(wc -l < "$FULL"); head -n "$LIM" "$FULL" | cut -c1-330; echo "($(( T > LIM ? T - LIM : 0 )) lines left out of $T; limit $LIM; the whole print: $FULL)"; exit "$1"; }
dfr() { df -m / | tail -1 | awk '{print $4}'; }
case "$MODE" in worklist|workdelete|tsclist|tscdelete) ;; *) say "MODE NOT KNOWN: $MODE; stopped"; fin 2;; esac
[ "$FULL" != "$LISTF" ] || { echo "THE PRINT AND THE LIST ARE ONE FILE; stopped"; exit 2; }
cd "$CL" || { say "CLONE NOT READ; stopped"; fin 2; }
R=$(GIT_NO_LAZY_FETCH=1 timeout 30 git ls-remote origin refs/heads/scratch/mouth_builder_second-tools 2>/dev/null | cut -c1-40)
A=1; [ ${#TIP} -eq 40 ] && [ ${#R} -eq 40 ] && { GIT_NO_LAZY_FETCH=1 timeout 20 git merge-base --is-ancestor "$TIP" "$R" 2>/dev/null; A=$?; }
say "(a) mode $MODE. git ls-remote: origin's scratch/mouth_builder_second-tools is at ${R:-NOT READ}. The tip named: $TIP. It is that commit or an ancestor of it: $([ "$A" -eq 0 ] && echo YES || echo "NO; stopped")"
[ "$A" -eq 0 ] || fin 2
pushed() {  # is the list file's blob in origin's tip's tree
  [ -f "$LISTF" ] || return 1
  lid=$(git hash-object --no-filters -- "$LISTF" 2>/dev/null); [ ${#lid} -eq 40 ] || return 1
  GIT_NO_LAZY_FETCH=1 timeout 60 git ls-tree -r "$R" 2>/dev/null | grep -qF "$lid"
}
case "$MODE" in
worklist)
  n=0; s=0
  for p in "$W"/*; do
    { [ -f "$p" ] && [ ! -L "$p" ]; } || { say "LEFT (not a regular file): $p"; continue; }
    z=$(stat -c %s "$p"); n=$((n+1)); s=$((s+z)); say "WORK $z $(basename "$p") $(sha256sum "$p" | cut -c1-8) lines of c150.sh that write it: $(grep -cF "\$WD/$(basename "$p")\"" /tmp/l99/c150.sh)"
  done
  say "(d) /tmp/l99/c150.sh stands in origin's tip's tree (pushed): $(GIT_NO_LAZY_FETCH=1 timeout 60 git ls-tree -r "$R" 2>/dev/null | grep -cF "$(git hash-object --no-filters /tmp/l99/c150.sh)") path(s). Any run of it writes its work files again."
  say "(d) mode worklist: $n files, $(awk -v b="$s" 'BEGIN{printf "%.1f", b/1048576}') MB by size; du -sm $W: $(du -sm "$W" | cut -f1) MB. Nothing deleted. df -m /: $(dfr) MB free"; fin 0;;
workdelete)
  pushed || { say "THE LIST IS NOT PUSHED (its bytes are not in origin's tip's tree) or not there: $LISTF; stopped, nothing deleted"; fin 2; }
  say "(b) the list $LISTF stands in origin's tip's tree: YES. df -m / before: $(dfr) MB free"
  nd=0; nn=0
  while read -r tag z name h; do
    [ "$tag" = WORK ] || continue
    case "$name" in */*|""|.*) nn=$((nn+1)); say "NOT DELETED, a name I do not take: $name"; continue;; esac
    p="$W/$name"
    if [ -f "$p" ] && [ ! -L "$p" ] && [ "$(stat -c %s "$p")" = "$z" ]; then
      if rm -f -- "$p"; then nd=$((nd+1)); say "DELETED $z B $p"; else nn=$((nn+1)); say "NOT DELETED, rm failed: $p"; fi
    else nn=$((nn+1)); say "NOT DELETED, not there or not the size listed: $p"; fi
  done < "$LISTF"
  sync
  say "(d) deleted $nd files; listed and not deleted $nn; left in $W: $(find "$W" -mindepth 1 | wc -l) entries (the folder stands). df -m / after: $(dfr) MB free"; fin 0;;
esac
# tsclist, tscdelete
IDS=$( { GIT_NO_LAZY_FETCH=1 timeout 60 git ls-tree -r "$TIP" 2>/dev/null; echo "====="; GIT_NO_LAZY_FETCH=1 timeout 60 git ls-tree -r "$R" 2>/dev/null; } | awk -F'\t' '/^=====$/{two=1; next} {split($1,a," "); if (!two) one[a[3]]=1; else if ((a[3] in one) && !(a[3] in seen)) {seen[a[3]]=1; print a[3] "\t" $2}}')
ni=$(printf '%s\n' "$IDS" | grep -c .)
say "(b) blob ids that stand in both trees: $ni"
[ "$ni" -gt 1000 ] || { say "THE TREES WERE NOT READ; stopped"; fin 2; }
NAMERS=$(find /tmp -maxdepth 3 -type f \( -name '*.sh' -o -name '*.py' -o -name '*.mjs' -o -name '*.js' -o -name '*.cjs' \) -size -1024k -not -path '/tmp/wtJ/*' -not -path '/tmp/wt26/*' -not -path '/tmp/tsc9/*' -not -name 'c152.sh' -print0 2>/dev/null | xargs -0 -r grep -lF tsc9 2>/dev/null)
nn0=$(printf '%s\n' "$NAMERS" | grep -c .)
say "(c) tools of mine that hold the text tsc9 (this tool aside): $nn0 $(printf '%s' "$NAMERS" | tr '\n' ';' | cut -c1-600)"
CAND=$(find "$TS" -xdev -type f -printf '%s\t%p\n' 2>/dev/null | while IFS=$'\t' read -r z p; do printf '%s\t%s\t%s\n' "$(git hash-object --no-filters -- "$p" 2>/dev/null)" "$z" "$p"; done)
CLASS=$( { printf '%s\n' "$IDS"; echo "====="; printf '%s\n' "$CAND"; } | awk -F'\t' '/^=====$/{two=1; next} !two{tip[$1]=$2; next} $3!=""{ id=$1; z=$2; p=$3; b=p; sub(/.*\//,"",b); e=b; sub(/.*\./,"",e); e=tolower(e); why="";
  if (!(id in tip)) why="its bytes are not in both trees"; else if (e=="glb") why="a glb"; else if (e ~ /^(png|jpg|jpeg|webp)$/) why="a picture"; else if (z+0==0) why="a file of 0 bytes";
  if (why=="") print "LIST\t" z "\t" id "\t" p "\t" tip[id]; else print "SKIP\t" why "\t" z "\t" p }')
say "(c) files walked under $TS: $(printf '%s\n' "$CAND" | grep -c .)"
printf '%s\n' "$CLASS" | awk -F'\t' '$1=="SKIP"{n[$2]++; s[$2]+=$3} END{for (k in n) printf "(c) LEFT: %s: %d files, %.1f MB\n", k, n[k], s[k]/1048576}' | sort >> "$FULL"
printf '%s\n' "$CLASS" | awk -F'\t' '$1=="LIST"{n++; s+=$2} END{printf "(b) ON THE LIST: %d files, %.1f MB by size\n", n, s/1048576}' >> "$FULL"
if [ "$MODE" = tsclist ]; then
  printf '%s\n' "$CLASS" | awk -F'\t' '$1=="LIST"{print "LIST " $2 " " $3 " " $4 " = " $5}' >> "$FULL"
  say "(d) mode tsclist: nothing deleted. du -sm $TS: $(du -sm "$TS" | cut -f1) MB. df -m /: $(dfr) MB free"; fin 0
fi
[ "$nn0" -eq 0 ] || { say "A TOOL OF MINE NAMES tsc9: nothing deleted; $TS left whole"; fin 3; }
pushed || { say "THE LIST IS NOT PUSHED (its bytes are not in origin's tip's tree) or not there: $LISTF; stopped, nothing deleted"; fin 2; }
say "(b) the list $LISTF stands in origin's tip's tree: YES. df -m / before: $(dfr) MB free"
nd=0; nn=0
while IFS=$'\t' read -r tag z id p tp; do
  [ "$tag" = LIST ] || continue
  case "$p" in "$TS"/*) ;; *) nn=$((nn+1)); say "NOT DELETED, not under $TS: $p"; continue;; esac
  grep -qxF "LIST $z $id $p = $tp" "$LISTF" || { nn=$((nn+1)); say "NOT DELETED, not on the pushed list: $p"; continue; }
  id2=none; { [ -f "$p" ] && [ ! -L "$p" ]; } && id2=$(git hash-object --no-filters -- "$p" 2>/dev/null)
  if [ "$id2" = "$id" ]; then
    if rm -f -- "$p"; then nd=$((nd+1)); say "DELETED $z B $p (the same bytes at $tp)"; else nn=$((nn+1)); say "NOT DELETED, rm failed: $p"; fi
  else nn=$((nn+1)); say "NOT DELETED, not the same at that moment: $p"; fi
done <<EOF
$CLASS
EOF
sync
say "(d) deleted $nd files; listed and not deleted $nn. du -sm $TS: $(du -sm "$TS" | cut -f1) MB. df -m / after: $(dfr) MB free"
fin 0
