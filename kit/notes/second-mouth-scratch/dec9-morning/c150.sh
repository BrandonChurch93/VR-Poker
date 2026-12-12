#!/bin/bash
# c150.sh <list|delete> <stdout limit> <clone> <the tip the lead named, 40 hex> <work folder> <least bytes> <full print file> <folder>...
# B6757 (1). "list" deletes nothing. "delete" deletes single files, and only as said here:
# (a) FIRST, in both modes: git ls-remote must show origin's refs/heads/scratch/mouth_builder_second-tools, and the named tip must be
#     that commit or an ancestor of it. Else it stops.
# (b) A file is on the list only if a file of the same bytes (git hash-object --no-filters) stands at a path of the named tip's tree
#     AND of origin's tip's tree. In "delete", just before each rm, the file's blob id is read again at that moment; it is deleted only
#     if that id is the id it was listed with and that id is in both trees. Regular files only; no link; no folder is removed.
# (c) Never touched, whatever their bytes: everything under the folders of HARD below (the lead's nine, and seven more of mine: my
#     working tools /tmp/g1 and /tmp/r69, and /tmp/s113, /tmp/l38, /tmp/l31, /tmp/l17, /tmp/l33 which hold inputs of my tools);
#     every *.glb; every picture (png, jpg, jpeg, webp); every file with a tool's ending (py, sh, mjs, js, cjs, ts); every file under
#     <least bytes> (a marker's name is what it carries); every file whose name stands in a tool, words or paper file of mine under
#     /tmp (read at depth 3 or less); every file under a folder /tmp/X/Y that such a file names. A name a tool builds while it runs is
#     NOT caught by this.
# (d) The full print file holds every path with its size and the tip's path of the same bytes, the counts skipped by reason, df before
#     and after. Stdout: the first <stdout limit> lines of it and the count left out.
# Only the folders given are walked. Nothing outside them is read for deleting.
export LC_ALL=C
MODE=$1; LIM=$2; CL=$3; TIP=$4; WD=$5; MIN=$6; FULL=$7; shift 7
HARD="/tmp/l11/ /tmp/l99/s6650tool/ /tmp/l99/s6709tool/ /tmp/l99/s6727tool/ /tmp/l99/keep_s6709/ /tmp/h6640/ /tmp/wtJ/ /tmp/wt26/ /tmp/lAMYulNGlQLP8CqzkGEGG/ /tmp/g1/ /tmp/r69/ /tmp/s113/ /tmp/l38/ /tmp/l31/ /tmp/l17/ /tmp/l33/"
mkdir -p "$WD"; : > "$FULL"
say() { echo "$1" >> "$FULL"; }
fin() { T=$(wc -l < "$FULL"); head -n "$LIM" "$FULL" | cut -c1-400; echo "($(( T > LIM ? T - LIM : 0 )) lines left out of $T; limit $LIM; the whole print: $FULL)"; exit "$1"; }
case "$MODE" in list|delete) ;; *) say "MODE NOT KNOWN: $MODE; stopped"; fin 2;; esac
cd "$CL" || { say "CLONE NOT READ; stopped"; fin 2; }
R=$(GIT_NO_LAZY_FETCH=1 timeout 30 git ls-remote origin refs/heads/scratch/mouth_builder_second-tools 2>/dev/null | cut -c1-40)
A=1; [ ${#TIP} -eq 40 ] && [ ${#R} -eq 40 ] && { GIT_NO_LAZY_FETCH=1 timeout 20 git merge-base --is-ancestor "$TIP" "$R" 2>/dev/null; A=$?; }
say "(a) mode $MODE. git ls-remote: origin's scratch/mouth_builder_second-tools is at ${R:-NOT READ}. The tip named: $TIP. It is that commit or an ancestor of it: $([ "$A" -eq 0 ] && echo YES || echo "NO; stopped")"
[ "$A" -eq 0 ] || fin 2
GIT_NO_LAZY_FETCH=1 timeout 60 git ls-tree -r "$TIP" > "$WD/tree1" 2>/dev/null; GIT_NO_LAZY_FETCH=1 timeout 60 git ls-tree -r "$R" > "$WD/tree2" 2>/dev/null
[ -s "$WD/tree1" ] && [ -s "$WD/tree2" ] || { say "A TREE NOT READ; stopped"; fin 2; }
awk -F'\t' 'FNR==NR{split($1,a," "); one[a[3]]=1; next} {split($1,a," "); if ((a[3] in one) && !(a[3] in seen)) {seen[a[3]]=1; print a[3] "\t" $2}}' "$WD/tree1" "$WD/tree2" > "$WD/ids"
say "(b) blob ids that stand in both trees: $(wc -l < "$WD/ids") (the named tip's tree $(wc -l < "$WD/tree1") files; origin's tip's tree $(wc -l < "$WD/tree2") files)"
find /tmp/l99 /tmp/g1 /tmp/r69 /tmp/l11 /tmp/l38 /tmp/l31 /tmp/l17 /tmp/l33 /tmp/s113 "$@" -maxdepth 3 -type f -size -1024k \( -name '*.py' -o -name '*.sh' -o -name '*.mjs' -o -name '*.js' -o -name '*.cjs' -o -name '*.ts' -o -name '*words*.txt' -o -name '*paper*.txt' -o -name '*.tpl.txt' \) -not -path '*/node_modules/*' -print0 2>/dev/null | xargs -0 -r cat 2>/dev/null > "$WD/corpus"
grep -a -oE '[A-Za-z0-9_+-][A-Za-z0-9_.+-]*\.[A-Za-z0-9]+' "$WD/corpus" | sort -u > "$WD/names"
grep -a -oE '/tmp/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+' "$WD/corpus" | sort -u > "$WD/subs"
say "(c) the tools, words and papers of mine read for names: $(wc -c < "$WD/corpus") bytes; names found $(wc -l < "$WD/names"); folders /tmp/X/Y found $(wc -l < "$WD/subs")"
: > "$WD/all"
for d in "$@"; do
  case "$d" in /tmp/?*) ;; *) say "FOLDER $d: not under /tmp; left"; continue;; esac
  { [ -d "$d" ] && [ ! -L "$d" ]; } || { say "FOLDER $d: not a folder; left"; continue; }
  find "$d" -xdev -type f -printf '%s\t%p\n' 2>/dev/null > "$WD/list"
  cut -f2- "$WD/list" | git hash-object --no-filters --stdin-paths > "$WD/ids2" 2>/dev/null
  if [ "$(wc -l < "$WD/ids2")" -ne "$(wc -l < "$WD/list")" ]; then say "FOLDER $d: NOT READ (a file could not be hashed); left whole"; continue; fi
  paste "$WD/ids2" "$WD/list" >> "$WD/all"
done
awk -F'\t' -v idsf="$WD/ids" -v namesf="$WD/names" -v subsf="$WD/subs" -v hard="$HARD" -v min="$MIN" '
BEGIN{n=split(hard,H," ")}
FILENAME==idsf {tip[$1]=$2; next}
FILENAME==namesf {nm[$1]=1; next}
FILENAME==subsf {sb[$1]=1; next}
{ id=$1; sz=$2; p=$3; why="";
  if (!(id in tip)) why="its bytes are not on the tip (not on the list)";
  else { for (i=1;i<=n;i++) if (index(p,H[i])==1) why="under a folder never touched";
    if (why=="") { b=p; sub(/.*\//,"",b); e=b; sub(/.*\./,"",e); e=tolower(e); k=split(p,c,"/");
      if (e=="glb") why="a glb";
      else if (e ~ /^(png|jpg|jpeg|webp)$/) why="a picture";
      else if (e ~ /^(py|sh|mjs|js|cjs|ts)$/) why="a tool by its ending";
      else if (sz+0 < min+0) why="under the least bytes";
      else if (b in nm) why="its name stands in a tool, words or paper of mine";
      else if (k>5 && (("/tmp/" c[3] "/" c[4]) in sb)) why="under a folder that a tool, words or paper of mine names"; } }
  if (why=="") print "DEL\t" sz "\t" id "\t" p "\t" tip[id]; else print "SKIP\t" why "\t" sz "\t" p; }' "$WD/ids" "$WD/names" "$WD/subs" "$WD/all" > "$WD/class"
say "(c) files walked in the folders given: $(wc -l < "$WD/all")"
awk -F'\t' '$1=="SKIP"{n[$2]++; s[$2]+=$3} END{for (k in n) printf "(c) SKIPPED: %s: %d files, %.1f MB\n", k, n[k], s[k]/1048576}' "$WD/class" | sort >> "$FULL"
awk -F'\t' '$1=="DEL"{n++; s+=$2; split($4,c,"/"); f[c[3]]+=$2; g[c[3]]++} END{printf "(b) ON THE LIST TO DELETE: %d files, %.1f MB. By folder:", n, s/1048576; for (k in f) printf " %s %d files %.1f MB;", k, g[k], f[k]/1048576; printf "\n"}' "$WD/class" >> "$FULL"
if [ "$MODE" = list ]; then say "(d) mode list: nothing deleted. df -m /: $(df -m / | tail -1 | awk '{print $4}') MB free. The list: $WD/class"; fin 0; fi
say "(d) df -m / before: $(df -m / | tail -1 | awk '{print $4}') MB free"
ND=0; NN=0
while IFS=$'\t' read -r tag sz id p tp; do
  [ "$tag" = DEL ] || continue
  id2=none; { [ -f "$p" ] && [ ! -L "$p" ]; } && id2=$(git hash-object --no-filters -- "$p" 2>/dev/null)
  if [ "$id2" = "$id" ] && grep -qF "$id" "$WD/ids"; then
    if rm -f -- "$p"; then ND=$((ND+1)); say "DELETED $sz B $p (the same bytes at $tp)"; else NN=$((NN+1)); say "NOT DELETED, rm failed: $p"; fi
  else NN=$((NN+1)); say "NOT DELETED, not the same at that moment: $p"; fi
done < "$WD/class"
sync
say "(d) deleted $ND files; listed and not deleted $NN. df -m / after: $(df -m / | tail -1 | awk '{print $4}') MB free"
fin 0
