#!/bin/bash
# c182.sh <print limit> [least MB, default 20]  -- B6876 (2): by file, which of my older folders under /tmp stand on a pushed tip.
# A LIST ONLY. It deletes nothing, moves nothing, pushes nothing. Reads: du, find, git with --no-optional-locks (ls-remote,
# ls-tree -r, hash-object). Writes scratch files of its own under /tmp/c182w.<pid> and removes them; keeps its whole
# print as /tmp/l99/c182.full.txt. For each folder of /tmp of the least MB or more: MB, files, and how many files (and MB)
# are byte for byte a blob in the tree of a pushed tip, by the first tip that holds it, in this order:
#   tools = origin's scratch/mouth_builder_second-tools; branch = origin's agent/mouth-inside; wtJ, wt26, clone = those
#   work trees' HEADs; draw = bcbbbe7c. (c167 reads how many remote names hold the three HEADs and bcbbbe7c.)
# Not read: /tmp/wt26 and /tmp/wtJ (c155 and c167 read them), /tmp/lAMYulNGlQLP8CqzkGEGG (left as it is), folders under the least MB.
L=${1:?print limit}; MIN=${2:-20}; W=/tmp/c182w.$$; mkdir -p "$W"; S0=$(date +%s); CL=/home/user/workspace/vr-poker
KEPT=" l11 l99 h6640 g1 r69 s113 l38 l31 l17 l33 "
{
: > "$W/map"
tip() { # label commit
  local n; n=$(cd "$CL" && GIT_NO_LAZY_FETCH=1 timeout 60 git --no-optional-locks ls-tree -r "$2" 2>/dev/null | awk -v l="$1" '{print $3, l}' | tee -a "$W/map" | wc -l)
  echo "TIP $1: ${2:0:8}; paths in its tree read: $n$([ "$n" = "0" ] && echo ' (TREE NOT READ on this machine)')"
}
R1=$(cd "$CL" && GIT_NO_LAZY_FETCH=1 timeout 30 git ls-remote origin refs/heads/scratch/mouth_builder_second-tools 2>/dev/null | cut -c1-40)
R2=$(cd "$CL" && GIT_NO_LAZY_FETCH=1 timeout 30 git ls-remote origin refs/heads/agent/mouth-inside 2>/dev/null | cut -c1-40)
[ -n "$R1" ] && tip tools "$R1" || echo "TIP tools: NOT READ"
[ -n "$R2" ] && tip branch "$R2" || echo "TIP branch: NOT READ"
tip wtJ "$(GIT_NO_LAZY_FETCH=1 git --no-optional-locks -C /tmp/wtJ rev-parse HEAD 2>/dev/null)"
tip wt26 "$(GIT_NO_LAZY_FETCH=1 git --no-optional-locks -C /tmp/wt26 rev-parse HEAD 2>/dev/null)"
tip clone "$(GIT_NO_LAZY_FETCH=1 git --no-optional-locks -C "$CL" rev-parse HEAD 2>/dev/null)"
tip draw bcbbbe7cec31e2bd19432646fd0917d77837c39b
du -xsm /tmp/*/ 2>/dev/null | sort -rn > "$W/du"
ALLN=$(wc -l < "$W/du"); ALLM=$(awk '{s+=$1} END{print s+0}' "$W/du")
echo "FOLDERS of /tmp: $ALLN, $ALLM MB in all; of $MIN MB or more: $(awk -v m="$MIN" '$1>=m' "$W/du" | wc -l) with $(awk -v m="$MIN" '$1>=m{s+=$1} END{print s+0}' "$W/du") MB; under $MIN MB: $(awk -v m="$MIN" '$1<m' "$W/du" | wc -l) with $(awk -v m="$MIN" '$1<m{s+=$1} END{print s+0}' "$W/du") MB (not read)"
TON=0; TOFF=0
while read -r mb d; do
  [ "$mb" -ge "$MIN" ] || continue
  n=$(basename "$d")
  case "$n" in wt26|wtJ) echo "$mb MB /tmp/$n: a work tree; read by c155 and c167, not here"; continue;; lAMYulNGlQLP8CqzkGEGG) echo "$mb MB /tmp/$n: left as it is; not read"; continue;; esac
  k=""; case "$KEPT" in *" $n "*) k=" KEPT by name in a ruling;";; esac
  find "$d" -xdev -type f -printf '%s\t%p\n' 2>/dev/null > "$W/list"
  cut -f2- "$W/list" | (cd "$CL" && timeout 40 git --no-optional-locks hash-object --no-filters --stdin-paths 2>/dev/null) > "$W/ids"
  if [ "$(wc -l < "$W/ids")" != "$(wc -l < "$W/list")" ]; then echo "$mb MB /tmp/$n:$k files $(wc -l < "$W/list"); NOT READ (the blob ids did not come in 40 s or a name broke the list)"; continue; fi
  paste "$W/ids" "$W/list" > "$W/both"
  awk -F'\t' -v mb="$mb" -v name="/tmp/$n" -v k="$k" -v root="$d" '
    NR==FNR { split($0, a, " "); if (!(a[1] in map)) map[a[1]] = a[2]; next }
    { f++; if ($1 in map) { on++; onb += $2; by[map[$1]]++ } else { off++; offb += $2; if ($2 > b1) { b2 = b1; p2 = p1; b1 = $2; p1 = $3 } else if ($2 > b2) { b2 = $2; p2 = $3 } } }
    END { s = ""; split("tools branch wtJ wt26 clone draw", o, " "); for (i = 1; i <= 6; i++) if (by[o[i]] > 0) s = s sprintf("%s %d, ", o[i], by[o[i]]);
      sub(root, "", p1); sub(root, "", p2);
      printf "%d MB %s:%s files %d; ON A TIP %d files, %.0f MB (%sby the first tip that holds each); ON NO TIP %d files, %.0f MB", mb, name, k, f, on, onb / 1048576, s, off, offb / 1048576;
      if (off > 0) printf "; the biggest on no tip: %s (%.0f MB)%s", substr(p1, 1, 60), b1 / 1048576, (p2 != "" ? sprintf(", %s (%.0f MB)", substr(p2, 1, 60), b2 / 1048576) : "");
      printf "\n"; printf "%.0f %.0f\n", onb, offb > "/dev/stderr" }' "$W/map" "$W/both" 2> "$W/sum"
  read -r sa sb < "$W/sum"; TON=$(( TON + ${sa:-0} )); TOFF=$(( TOFF + ${sb:-0} ))
done < "$W/du"
echo "SUM over the folders read: on a tip $(( TON / 1048576 )) MB; on no tip $(( TOFF / 1048576 )) MB. MB by file sizes, not by blocks on disk; du's MB stand at each line's head."
echo "WHAT 'ON A TIP' SAYS: the file's bytes stand in a pushed tree. It does not say the folder is not needed: a kept file, a print or a log a ruling names may stand on a tip and still be kept."
echo "Nothing deleted, moved or pushed by this tool. SECONDS: $(( $(date +%s) - S0 )). Root free $(df -m / | awk 'NR==2{print $4}') MB; memory free $(free -m | awk 'NR==2{print $7}') MB"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$W/out" 2>&1
N=$(wc -l < "$W/out"); head -n "$L" "$W/out" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"; cp "$W/out" /tmp/l99/c182.full.txt; rm -rf "$W"
