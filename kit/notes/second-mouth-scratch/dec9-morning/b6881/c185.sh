#!/bin/bash
# c185.sh <print limit>  -- B6881 (3): by file alone, the read that would name the maker of the trial's NORMAL steps.
# The header of public/assets/men/donnie-head.film.glb at commit 708fd212 (the head my record names as given to the trial's
# make) and the lines with NORMAL in pipeline/heads/donnie/tripo/fit.py at that commit, IF both blobs stand on this machine
# (GIT_NO_LAZY_FETCH=1: nothing is fetched). READ ONLY: the head's files are the head's builder's; nothing in them is mended.
# Also: whether a record of mine says the trial's head came through shape_normals_row.py.
# Writes a copy of the head's blob to its own scratch folder /tmp/c185w.<pid> for the header read and removes that folder.
L=${1:?print limit}; W=/tmp/c185w.$$; mkdir -p "$W"; S0=$(date +%s); CL=/home/user/workspace/vr-poker
C=708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a; HP=public/assets/men/donnie-head.film.glb; FP=pipeline/heads/donnie/tripo/fit.py
G() { (cd "$CL" && GIT_NO_LAZY_FETCH=1 timeout 20 git --no-optional-locks "$@" 2>/dev/null); }
{
echo "COMMIT $C: on this machine: $([ "$(G cat-file -t $C)" = "commit" ] && echo YES || echo NO); $(G show -s --format='%h | %an | %ad | %s' $C | cut -c1-140)"
for p in "$HP" "$FP" pipeline/mouth/shape_normals_row.py pipeline/mouth/fit_mouth.py; do
  id=$(G rev-parse "$C:$p"); if [ -z "$id" ]; then echo "PATH $p at that commit: NOT READ (no tree or no such path)"; continue; fi
  echo "PATH $p at that commit: blob ${id:0:8}; its bytes on this machine: $(G cat-file -e "$id" && echo "YES, $(G cat-file -s "$id") B" || echo NO)"
done
for c in 4afd7ee6 fafa093e f0e620d0 bcbbbe7cec31e2bd19432646fd0917d77837c39b; do echo "   the same head path at ${c:0:8}: blob $(G rev-parse "$c:$HP" | cut -c1-8)"; done
hid=$(G rev-parse "$C:$HP")
if [ -n "$hid" ] && G cat-file -e "$hid"; then
  G cat-file blob "$hid" > "$W/head_at_708fd212.film.glb"
  echo "THE HEAD AT 708fd212: $(stat -c %s "$W/head_at_708fd212.film.glb") B; first letters: $(head -c 4 "$W/head_at_708fd212.film.glb" | tr -c 'A-Za-z0-9' '.'); sha256 $(sha256sum "$W/head_at_708fd212.film.glb" | cut -c1-12)"
  timeout 30 python3 -B /tmp/l99/c181.py "$W/head_at_708fd212.film.glb" 2>&1 | sed "s|$W/||" | cut -c1-200
else echo "THE HEAD AT 708fd212: its bytes do not stand on this machine; header NOT READ"; fi
fid=$(G rev-parse "$C:$FP")
if [ -n "$fid" ] && G cat-file -e "$fid"; then
  G cat-file blob "$fid" > "$W/fit.py"
  echo "THE HEAD'S MAKER $FP at 708fd212: $(wc -l < "$W/fit.py") lines; lines with NORMAL: $(grep -c 'NORMAL' "$W/fit.py"); with targets: $(grep -c 'targets' "$W/fit.py"); with sparse: $(grep -c 'sparse' "$W/fit.py"); shown: the first 14 with NORMAL"
  grep -n 'NORMAL' "$W/fit.py" | head -14 | cut -c1-175 | sed 's/^/   /'
  echo "   names of other scripts in it (the first 12): $(grep -ohE '[A-Za-z0-9_/.-]+\.py' "$W/fit.py" | sort -u | head -12 | tr '\n' ' ' | cut -c1-170)"
  echo "   the last commits that touched it, up to that commit: $(G log -3 --format='%h %an %ad' --date=short "$C" -- "$FP" | tr '\n' ';' | cut -c1-170)"
else echo "THE HEAD'S MAKER $FP at 708fd212: its bytes do not stand on this machine; NOT READ"; fi
R=/tmp/l99/s6650tool/built/donnie.film.json
echo "MY RECORD $R: $([ -f "$R" ] && echo "$(stat -c %s "$R") B" || echo 'NOT THERE'); its lines that say what went in:"
grep -oE '"(in|inFromCommit|inSha256|inSha|inBytes|headIn|shapeNormals|normals|targetKeys)[A-Za-z0-9]*" *: *("[^"]{0,100}"|[0-9a-z.\[][^,}]{0,80})' "$R" 2>/dev/null | head -8 | cut -c1-170 | sed 's/^/   /'
echo "DOES A RECORD OF MINE SAY the trial's head came through shape_normals_row.py?"
echo "   files of the kept folder's built/ that name it: $(grep -l 'shape_normals_row' /tmp/l99/s6650tool/built/* 2>/dev/null | wc -l)"
echo "   my papers and words (/tmp/l99/*.txt, /tmp/r69/mail*.txt) that name it: $(grep -l 'shape_normals_row' /tmp/l99/*.txt /tmp/r69/mail*.txt 2>/dev/null | wc -l); of them, with s6650 on the same line: $(grep -l 's6650.*shape_normals_row\|shape_normals_row.*s6650' /tmp/l99/*.txt /tmp/r69/mail*.txt 2>/dev/null | wc -l)"
grep -h 's6650.*shape_normals_row\|shape_normals_row.*s6650' /tmp/l99/*.txt /tmp/r69/mail*.txt 2>/dev/null | head -3 | cut -c1-175 | sed 's/^/   /'
echo "   files named s6650* at the top of /tmp/l99 and /tmp/l11: $(ls -d /tmp/l99/s6650* /tmp/l11/s6650* 2>/dev/null | tr '\n' ' ' | cut -c1-170)"
echo "   of them, plain files that name shape_normals_row: $(for f in /tmp/l99/s6650* /tmp/l11/s6650*; do [ -f "$f" ] && grep -Il 'shape_normals_row' "$f" 2>/dev/null; done | wc -l)"
echo "Nothing of the head's changed. Nothing fetched. SECONDS: $(( $(date +%s) - S0 )). Root free $(df -m / | awk 'NR==2{print $4}') MB"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$W/out" 2>&1
N=$(wc -l < "$W/out"); head -n "$L" "$W/out" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"; cp "$W/out" /tmp/l99/c185.full.txt; rm -rf "$W"
