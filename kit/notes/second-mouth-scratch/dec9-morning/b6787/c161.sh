#!/bin/bash
# c161.sh <print limit> <folder> <clone> <c159's print>
# B6787 (2). By git alone, 0 MB: reads only. No fetch (GIT_NO_LAZY_FETCH=1, --no-optional-locks). Writes no file, deletes
# nothing, pushes nothing. It meets nothing.
# The names: the lines "ON NO TREE READ: <path> (" of c159's print (71 said). For each: git hash-object --no-filters of the
# file under <folder>; then git cat-file -e <blob> in <clone>'s store. Where the blob is in the store: is it in the list of
# git rev-list --objects --missing=allow-any --remotes (a pushed history as my clone holds it, not read from origin now);
# if not, in that of --all plus each work tree's HEAD (a local name alone); if not, in the store on no ref.
# For a blob on a pushed history: the first remote name (by name order) whose tip's tree holds that blob, else "in the history, on no tip read".
# Prints three counts (and the middle one split), then names by group up to the limit, and the count of lines left out.
LIM=${1:-40}; F=$2; C=$3; P=$4
export GIT_NO_LAZY_FETCH=1
g() { timeout 120 git --no-optional-locks -C "$C" "$@"; }
OUT=$(
names=$(grep '^ON NO TREE READ: ' "$P" | sed -e 's/^ON NO TREE READ: //' -e 's/ ([0-9][0-9]* B; .*$//')
echo "NAMES from c159's print: $(printf '%s\n' "$names" | grep -c .) (71 said)"
rem=$(g rev-list --objects --missing=allow-any --remotes 2>/dev/null | cut -c1-40 | sort -u)
heads=$(g worktree list --porcelain 2>/dev/null | awk '$1=="HEAD"{print $2}')
all=$(g rev-list --objects --missing=allow-any --all $heads 2>/dev/null | cut -c1-40 | sort -u)
echo "OBJECTS my clone lists: under remote names $(printf '%s\n' "$rem" | grep -c .); under all names and the work trees' HEADs $(printf '%s\n' "$all" | grep -c .); remote names $(g for-each-ref refs/remotes | wc -l); shallow: $(g rev-parse --is-shallow-repository)"
np=0; nl=0; ns=0; nn=0; nm=0; A=""; B=""; S=""; N=""
while IFS= read -r p; do
  [ -z "$p" ] && continue
  if [ ! -f "$F/$p" ]; then nm=$((nm+1)); N="$N
MISSING under the folder: $p"; continue; fi
  h=$(git hash-object --no-filters -- "$F/$p")
  if g cat-file -e "$h" 2>/dev/null; then
    if printf '%s\n' "$rem" | grep -qx "$h"; then np=$((np+1)); A="$A
$h $p"
    elif printf '%s\n' "$all" | grep -qx "$h"; then nl=$((nl+1)); B="$B
ON A LOCAL NAME ALONE: $p (blob ${h:0:8})"
    else ns=$((ns+1)); S="$S
IN THE STORE ON NO REF: $p (blob ${h:0:8})"; fi
  else nn=$((nn+1)); N="$N
IN NO STORE: $p (blob ${h:0:8})"; fi
done <<EOF
$names
EOF
echo "THREE COUNTS: on a pushed history $np; in the store on no pushed history $((nl+ns)) (on a local name or a work tree's HEAD alone $nl; on no ref $ns); in no store $nn. Not under the folder now: $nm. Sum $((np+nl+ns+nn+nm))."
if [ $np -gt 0 ]; then
  tips=$(g for-each-ref --sort=refname --format='%(objectname) %(refname:short)' refs/remotes | head -500)
  left="$A"; shown=0
  while IFS=' ' read -r c r; do
    [ -z "$(printf '%s' "$left" | grep .)" ] && break
    [ $shown -ge 60 ] && break
    t=$(g ls-tree -r "$c" 2>/dev/null | awk '{print $3}' | sort -u)
    hit=$(printf '%s\n' "$left" | grep . | while IFS=' ' read -r h p; do printf '%s\n' "$t" | grep -qx "$h" && echo "$h $p"; done)
    if [ -n "$hit" ]; then
      printf '%s\n' "$hit" | while IFS=' ' read -r h p; do echo "ON A PUSHED HISTORY: $p (blob ${h:0:8}) first remote name by name order: $r at ${c:0:8}"; done
      left=$(printf '%s\n' "$left" | grep . | grep -vxF "$hit")
    fi
    shown=$((shown+1))
  done <<EOF2
$tips
EOF2
  printf '%s\n' "$left" | grep . | while IFS=' ' read -r h p; do echo "ON A PUSHED HISTORY: $p (blob ${h:0:8}) on none of the first $shown remote tips by name order"; done
fi
printf '%s\n' "$B" | grep .
printf '%s\n' "$S" | grep .
printf '%s\n' "$N" | grep .
echo "This read meets nothing. Nothing deleted, nothing fetched, no file written."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew."
)
printf '%s\n' "$OUT" | head -n "$LIM" | cut -c1-400
n=$(printf '%s\n' "$OUT" | wc -l); echo "($(( n > LIM ? n - LIM : 0 )) lines left out of $n; limit $LIM)"
