#!/bin/bash
# c192.sh <print limit>  -- B6916 (2): by file alone, READ ONLY. The lines with NORMAL in the head's fit
# (pipeline/heads/donnie/tripo/fit.py): which line makes the numbers of the NORMAL steps and from what it reckons them.
# The head's files are his builder's: no line changed, nothing fetched (GIT_NO_LAZY_FETCH=1), nothing deleted.
# Looks for the bytes of fit.py as commit 7fd82c7c9f53 lists it (blob id from my print c188.tree.txt) in every git
# folder on this machine that I know (main clone, /tmp/wtJ, /tmp/wt26, /tmp/h6640), and for the copies of fit.py that
# stand as files. Also lists the .py files of that commit's tree with 'normal' in the name and whether their bytes are here.
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c192.full.txt; TR=/tmp/l99/c188.tree.txt; FP=pipeline/heads/donnie/tripo/fit.py; W=/tmp/l99/c192.fit
REPOS="/home/user/workspace/vr-poker /tmp/wtJ /tmp/wt26 /tmp/h6640"
G() { (cd "$1" && shift && GIT_NO_LAZY_FETCH=1 timeout 20 git --no-optional-locks "$@" 2>/dev/null); }
show() { # $1 file, $2 label
  echo "   $2: $(wc -l < "$1") lines, sha256 $(sha256sum "$1" | cut -c1-8); lines with NORMAL: $(grep -c 'NORMAL' "$1"); with 'normal' in any case: $(grep -ci 'normal' "$1"); defs with normal in the name: $(grep -ciE '^ *def [a-z_0-9]*normal' "$1")"
  grep -nE '^ *def [A-Za-z_0-9]*[Nn]ormal' "$1" | head -8 | cut -c1-170 | sed 's/^/      DEF /'
  grep -n 'NORMAL' "$1" | head -16 | cut -c1-180 | sed 's/^/      /'
}
{
id=$(grep "	$FP\$" $TR | awk '{print $3}')
echo "fit.py AS COMMIT 7fd82c7c9f53 LISTS IT (my print c188.tree.txt): blob ${id:0:8}"
FOUND=""
for r in $REPOS; do [ -e $r/.git ] || continue; has=NO; [ -n "$id" ] && G $r cat-file -e $id && has=YES; echo "   its bytes in $r: $has"; [ $has = YES ] && [ -z "$FOUND" ] && FOUND=$r; done
if [ -n "$FOUND" ]; then G $FOUND cat-file blob $id > $W.7fd82c7c.py; echo "THE HEAD'S fit.py OF THAT COMMIT, read from $FOUND:"; show $W.7fd82c7c.py "blob ${id:0:8}"
  { echo "== every line with normal in any case, with its number (fit.py blob ${id:0:8})"; grep -ni 'normal' $W.7fd82c7c.py | cut -c1-220; } > /tmp/l99/c192.lines.txt
else echo "THE HEAD'S fit.py OF THAT COMMIT: its bytes are in none of those folders. NOT READ."; fi
echo "OTHER fit.py OF THE HEAD THAT STAND HERE (blob ids by commit; the files as they stand):"
for c in 4afd7ee6 fafa093e f0e620d0 bcbbbe7cec31e2bd19432646fd0917d77837c39b 708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a; do b=$(G /home/user/workspace/vr-poker rev-parse --verify -q "$c:$FP"); echo "   at ${c:0:8}: blob ${b:0:8}$([ -z "$b" ] && echo '(path not read)')$([ -n "$b" ] && [ "$b" = "$id" ] && echo ' = THE SAME BLOB')$([ -n "$b" ] && G /home/user/workspace/vr-poker cat-file -e $b && echo ', bytes here' )"; done
for f in /tmp/wtJ/$FP /tmp/wt26/$FP /home/user/workspace/vr-poker/$FP; do [ -f $f ] && show $f "$f" || echo "   $f: no such file"; done
echo ".py FILES OF THAT COMMIT'S TREE WITH normal IN THE NAME: $(grep -ciE 'normal[^/]*\.py$' $TR); under pipeline/heads/donnie: $(grep -E 'pipeline/heads/donnie/' $TR | grep -ciE 'normal[^/]*\.py$'); .py files under pipeline/heads/donnie/tripo/second_builder: $(grep -cE 'pipeline/heads/donnie/tripo/second_builder/.*\.py$' $TR)"
grep -iE 'normal[^/]*\.py$' $TR | head -8 | while read -r m t b p; do h=NO; for r in $REPOS; do [ -e $r/.git ] && G $r cat-file -e $b && h="YES ($r)" && break; done; echo "      ${b:0:8} $p: bytes here $h" | cut -c1-190; done
echo "   paths of that tree with b6609 in the name: $(grep -c 'b6609' $TR); of them .py: $(grep 'b6609' $TR | grep -c '\.py$'); .json: $(grep 'b6609' $TR | grep -c '\.json$'); .md or .txt: $(grep 'b6609' $TR | grep -cE '\.(md|txt)$')"
echo "Nothing of the head's changed. Nothing fetched. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"
