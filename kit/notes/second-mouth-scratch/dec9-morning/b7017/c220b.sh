#!/bin/bash
# c220b.sh <print limit> <names|grep|json> <arg> [arg2]  -- B7017 (2), by file, no start, NO FETCH: what the branch
# agent/head-donnie-second, as my main clone holds it, keeps of corner_pit.py's own readings.
#   names <regex>          the file names under pipeline/heads/donnie/tripo/second_builder (all depths) that match
#   grep <file> <regex>    the lines of that file (path under second_builder) that match, each cut at 330 letters
#   json <file>            a result file of corner_pit.py: for each still and side the corner px, the box, the px by
#                          kind, the dark px by kind, the row's number, the loop's opening by column of the box
# READ ONLY. Nothing deleted. It meets nothing.
L=${1:?print limit}; MODE=${2:?mode}; A=${3:?arg}; A2=${4:-}
D=/tmp/l99; M=/home/user/workspace/vr-poker; P=pipeline/heads/donnie/tripo/second_builder; R=origin/agent/head-donnie-second
TAG=$(echo "$MODE.$A" | tr -c 'A-Za-z0-9._\n' '_' | cut -c1-60); O=$D/c220b.$TAG.full.txt
G(){ GIT_NO_LAZY_FETCH=1 timeout 20 git -C $M "$@" 2>/dev/null; }
{
CM=$(G rev-parse -q --verify "$R^{commit}"); echo "c220b $MODE $A $A2: the ref $R at ${CM:0:8} as my clone holds it"
case $MODE in
 names) echo "names that match ($(G ls-tree -r --name-only $CM $P/ | grep -ciE "$A") of $(G ls-tree -r --name-only $CM $P/ | wc -l)):"; G ls-tree -r --name-only $CM $P/ | grep -iE "$A" | sed "s|^$P/||" ;;
 grep) B=$(G rev-parse -q --verify "$CM:$P/$A"); if [ -n "$B" ] && G cat-file -e $B; then echo "$A: blob ${B:0:10}, $(G cat-file -p $B | wc -l) lines; lines that match ($(G cat-file -p $B | grep -ciE "$A2")):"; G cat-file -p $B | grep -niE "$A2" | cut -c1-1200 | fold -w 300; else echo "$A: NOT HELD"; fi ;;
 json) B=$(G rev-parse -q --verify "$CM:$P/$A"); if [ -n "$B" ] && G cat-file -e $B; then echo "$A: blob ${B:0:10}, $(G cat-file -p $B | wc -c) bytes"
   G cat-file -p $B | python3 -B -c '
import json, sys
d = json.load(sys.stdin)
print("tool %s; says: %s; dark is Lum under %s" % (d.get("tool"), str(d.get("says"))[:300], d.get("darkIsLumUnder")))
for name, s in (d.get("stills") or {}).items():
    hd = s.get("headFileRead") or {}; face = s.get("face") or {}
    print("STILL %s: head file %s %s; face shapes: %s" % (name, hd.get("file"), str(hd.get("sha256"))[:8], json.dumps(face.get("shapes"))[:260]))
    sides = s if "pictureRight" in s else next((v for v in s.values() if isinstance(v, dict) and "pictureRight" in v), {})
    if not sides: print("   no side found; the keys of the still: %s" % " ".join(s.keys()))
    for side in ("pictureRight", "pictureLeft"):
        e = sides.get(side)
        if not e: continue
        op = e.get("loopsOpeningByColumn") or []
        print("   %s: corner point %s at px %s; box %s; px by kind %s; dark px %s by kind %s; of the mouths piece %s; of the heads skin %s; the loops widest opening %s px" % (
            side, e.get("cornersPoint"), e.get("cornerPx"), e.get("box"), json.dumps(e.get("pxByKind")), e.get("darkPx"), json.dumps(e.get("darkPxByKind")), e.get("darkPxOfTheMouthsPiece"), e.get("darkPxOfTheHeadsSkin"), e.get("loopsWidestOpeningPx")))
        print("      the loops opening by column of the box (column:px): %s" % " ".join("%s:%s" % (q.get("x"), q.get("openingPx")) for q in op))
'
   else echo "$A: NOT HELD"; fi ;;
esac
echo "Read only. No fetch. Nothing started. Nothing deleted. It meets nothing."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-330; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
