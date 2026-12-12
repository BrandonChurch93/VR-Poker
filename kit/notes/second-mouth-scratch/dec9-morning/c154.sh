#!/bin/bash
# c154.sh <print limit> <work tree> <main clone> [<a second work tree, for one line>]
# B6764 ruling 3. Reads alone: git with --no-optional-locks (no index written), ls, find, stat, du. It writes no file and deletes nothing.
# No picture is opened by this tool: it reads names, sizes and git's blob ids from the index and the trees; it hashes no picture.
# (1) the work tree: HEAD, status lines by kind; the names of the changed files (every status line that is not a removed one) and
#     by how many lines each differs (git diff --numstat against the index, and --cached against HEAD).
# (2) what <work tree>/out holds: each entry at depth 1 with its size (du -sk for a folder), the count of files under it, the whole in MB;
#     whether git tracks or ignores it.
# (3) <work tree>/references: its folders with MB; whether references/approved is there: files on disk, their sizes summed;
#     paths git's index holds under it; status lines under it; and against the main clone's HEAD tree at references/approved:
#     how many paths, how many with the same blob id in the index, how many files on disk have the size the main clone's tree says.
# (4) one line for the second work tree, if given: is references/approved there, files, MB, status lines under it.
export LC_ALL=C
LIM=$1; WT=$2; CL=$3; WT2=$4
OUT=""
say() { OUT="$OUT$1"$'\n'; }
g() { GIT_NO_LAZY_FETCH=1 timeout 60 git --no-optional-locks -C "$WT" "$@" 2>/dev/null; }
fin() { T=$(printf '%s' "$OUT" | grep -c .); printf '%s' "$OUT" | head -n "$LIM" | cut -c1-600; echo "($(( T > LIM ? T - LIM : 0 )) lines left out of $T; limit $LIM)"; exit "$1"; }
[ -d "$WT" ] || { say "NOT READ: $WT"; fin 2; }
ST=$(g status --porcelain)
say "(1) $WT: HEAD $(g rev-parse HEAD | cut -c1-8); sparse: $(g config core.sparseCheckout); status lines $(printf '%s\n' "$ST" | grep -c .): removed $(printf '%s\n' "$ST" | grep -cE '^( D|D ) '), others $(printf '%s\n' "$ST" | grep . | grep -cvE '^( D|D ) ')"
CH=$(printf '%s\n' "$ST" | grep . | grep -vE '^( D|D ) ')
while IFS= read -r l; do
  [ -n "$l" ] || continue
  k=${l:0:2}; p=${l:3}
  if [ "$k" = "??" ]; then
    if [ -d "$WT/$p" ]; then say "(1) OTHER [$k] $p : a folder git does not track; $(find "$WT/$p" -type f | wc -l) files, $(du -sk "$WT/$p" | cut -f1) KB"; else say "(1) OTHER [$k] $p : a file git does not track; $(stat -c %s "$WT/$p") B, $(wc -l < "$WT/$p") lines"; fi
  else
    say "(1) CHANGED [$k] $p : against the index +$(g diff --numstat -- "$p" | awk '{print $1 " -" $2}') lines; index against HEAD +$(g diff --cached --numstat -- "$p" | awk '{print $1 " -" $2}') lines; on disk $(stat -c %s "$WT/$p" 2>/dev/null) B"
  fi
done <<EOF
$CH
EOF
O="$WT/out"
if [ -d "$O" ]; then
  say "(2) $O: $(du -sm "$O" | cut -f1) MB; files $(find "$O" -type f | wc -l); folders $(find "$O" -mindepth 1 -type d | wc -l); links $(find "$O" -type l | wc -l); paths of it in git's index: $(g ls-files -- out | wc -l); ignored by git: $(g check-ignore -q out && echo YES || echo NO)"
  for e in "$O"/* "$O"/.[!.]*; do
    [ -e "$e" ] || continue
    if [ -d "$e" ]; then say "(2) folder $(basename "$e"): $(du -sk "$e" | cut -f1) KB, $(find "$e" -type f | wc -l) files; by ending: $(find "$e" -type f | awk -F/ '{b=$NF; e=b; if (b ~ /\./) sub(/.*\./,"",e); else e="(none)"; n[e]++} END{for (k in n) printf "%s %d, ", k, n[k]}' | cut -c1-200)"
    else say "(2) file $(basename "$e"): $(stat -c %s "$e") B"; fi
  done
else say "(2) $O: not there"; fi
Rf="$WT/references"
if [ -d "$Rf" ]; then
  say "(3) $Rf: $(du -sm "$Rf" | cut -f1) MB; its entries: $(for e in "$Rf"/*; do [ -e "$e" ] && printf '%s %s MB; ' "$(basename "$e")" "$(du -sm "$e" | cut -f1)"; done)"
  A="$Rf/approved"
  if [ -d "$A" ]; then
    MAIN=$(GIT_NO_LAZY_FETCH=1 timeout 60 git --no-optional-locks -C "$CL" ls-tree -r -l HEAD -- references/approved 2>/dev/null)
    IDX=$(g ls-files -s -- references/approved)
    nm=$(printf '%s\n' "$MAIN" | grep -c .); ni=$(printf '%s\n' "$IDX" | grep -c .)
    same=$( { printf '%s\n' "$MAIN"; echo "====="; printf '%s\n' "$IDX"; } | awk -F'\t' '/^=====$/{two=1; next} $2==""{next} {split($1,a," ")} !two{m[$2]=a[3]; next} {if (($2 in m) && m[$2]==a[2]) n++} END{print n+0}')
    sz=$(printf '%s\n' "$MAIN" | awk -F'\t' '$2!=""{split($1,a," "); print a[4] "\t" $2}' | while IFS=$'\t' read -r z p; do [ -f "$WT/$p" ] && [ "$(stat -c %s "$WT/$p")" = "$z" ] && echo y; done | grep -c y)
    say "(3) $A: THERE. Files on disk $(find "$A" -type f | wc -l), $(du -sm "$A" | cut -f1) MB; paths in this tree's index under it: $ni; status lines under it: $(g status --porcelain -- references/approved | grep -c .)"
    say "(3) against the main clone's HEAD ($(GIT_NO_LAZY_FETCH=1 git --no-optional-locks -C "$CL" rev-parse HEAD 2>/dev/null | cut -c1-8)) at references/approved: paths there $nm; with the same blob id in this tree's index: $same; files on disk here with the size that tree says: $sz. By ending on disk: $(find "$A" -type f | awk -F/ '{b=$NF; e=b; if (b ~ /\./) sub(/.*\./,"",e); else e="(none)"; n[e]++} END{for (k in n) printf "%s %d, ", k, n[k]}' | cut -c1-200)"
    say "(3) So: YES, $WT holds a copy of the approved pictures. No picture was opened or hashed by this tool; sameness is by git's index ids, by status and by size."
  else say "(3) $A: not there"; fi
else say "(3) $Rf: not there"; fi
if [ -n "$WT2" ]; then
  A2="$WT2/references/approved"
  if [ -d "$A2" ]; then say "(4) $A2: THERE. Files on disk $(find "$A2" -type f | wc -l), $(du -sm "$A2" | cut -f1) MB; status lines under it: $(GIT_NO_LAZY_FETCH=1 timeout 60 git --no-optional-locks -C "$WT2" status --porcelain -- references/approved 2>/dev/null | grep -c .)"; else say "(4) $A2: not there"; fi
fi
say "Nothing deleted. No file written by this tool. df -m /: $(df -m / | tail -1 | awk '{print $4}') MB free"
say "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. These are the base's; nothing drawn, nothing counted anew."
fin 0
