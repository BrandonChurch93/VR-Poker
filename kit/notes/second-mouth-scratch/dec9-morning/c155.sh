#!/bin/bash
# c155.sh <print limit> <work tree> <main clone> <path in the work tree> [<path> ...]
# B6774 ruling 2. Reads alone: git with --no-optional-locks, stat. It writes no file, deletes nothing, pushes nothing.
# For each path: its size, its git blob id (git hash-object --no-filters), its sha256; whether that blob id stands in origin's tip's
# tree of scratch/mouth_builder_second-tools (git ls-remote, then ls-tree -r of that commit) and at which paths (up to 4 named);
# and beside it whether HEAD's own blob of that path (the work tree's HEAD) is a different one.
# Last line per path: STANDS ON THE TIP or DOES NOT STAND ON THE TIP.
export LC_ALL=C
LIM=$1; WT=$2; CL=$3; shift 3
OUT=""
say() { OUT="$OUT$1"$'\n'; }
fin() { T=$(printf '%s' "$OUT" | grep -c .); printf '%s' "$OUT" | head -n "$LIM" | cut -c1-600; echo "($(( T > LIM ? T - LIM : 0 )) lines left out of $T; limit $LIM)"; exit "$1"; }
R=$(cd "$CL" && GIT_NO_LAZY_FETCH=1 timeout 30 git ls-remote origin refs/heads/scratch/mouth_builder_second-tools 2>/dev/null | cut -c1-40)
[ ${#R} -eq 40 ] || { say "ORIGIN'S TIP NOT READ; stopped"; fin 2; }
TREE=$(cd "$CL" && GIT_NO_LAZY_FETCH=1 timeout 60 git --no-optional-locks ls-tree -r "$R" 2>/dev/null)
nt=$(printf '%s\n' "$TREE" | grep -c .)
say "origin's scratch/mouth_builder_second-tools is at $R; paths in its tree: $nt"
[ "$nt" -gt 1000 ] || { say "THE TREE WAS NOT READ; stopped"; fin 2; }
for p in "$@"; do
  f="$WT/$p"
  { [ -f "$f" ] && [ ! -L "$f" ]; } || { say "NOT READ: $f"; continue; }
  id=$(cd "$CL" && git --no-optional-locks hash-object --no-filters -- "$f")
  hid=$(GIT_NO_LAZY_FETCH=1 git --no-optional-locks -C "$WT" rev-parse "HEAD:$p" 2>/dev/null)
  at=$(printf '%s\n' "$TREE" | awk -F'\t' -v id="$id" '{split($1,a," "); if (a[3]==id) print $2}')
  na=$(printf '%s\n' "$at" | grep -c .)
  say "$f: $(stat -c %s "$f") B; blob id $id; sha256 $(sha256sum "$f" | cut -c1-8); the work tree's HEAD holds blob ${hid:0:8} at that path (the same: $([ "$id" = "$hid" ] && echo YES || echo NO))"
  if [ "$na" -gt 0 ]; then say "  STANDS ON THE TIP at $na path(s): $(printf '%s' "$at" | head -4 | tr '\n' ';')"; else say "  DOES NOT STAND ON THE TIP"; fi
done
say "No file written by this tool. Nothing pushed by this tool. df -m /: $(df -m / | tail -1 | awk '{print $4}') MB free"
say "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. These are the base's; nothing drawn, nothing counted anew."
fin 0
