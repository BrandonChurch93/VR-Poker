#!/usr/bin/env bash
# cut_print.sh <folder of records before> <folder of records after> <work folder the rows were read on> <what stands in it, in words>
# A PRINT for the lead's B4975 (1): every row tool's records read on one work folder with the readers' cut as it was
# (from x 400) and as it is (from x 300), laid side by side by scratch/records_differ.py: first the leaves a bar or a
# row hangs on, then every leaf that differs. Writes nothing; draws nothing. "zero +changes" only when git status is empty.
set -u; HERE=$(cd "$(dirname "$0")" && pwd); B=$1; A=$2; W=$3; WHAT=$4
C=$(git -C "$HERE" rev-parse HEAD); N=$(git -C "$HERE" status --porcelain | wc -l); [ "$N" = 0 ] && CH="zero +changes" || CH="+changes"
echo "cut_print.sh at commit $C, $CH; headMirrored false"
echo "the work folder: $W ($WHAT)"
for f in "$W"/paint/*.png "$W"/lit/*.png; do [ -f "$f" ] && echo "  $(sha256sum "$f" | cut -c1-16)  $(stat -c %s "$f") B  ${f#$W/}"; done
for d in "$B" "$A"; do echo "records in $d were made at: $(grep -h '"commit"' "$d"/*.json | sort | uniq -c | sed 's/ *"commit": *//; s/,$//' | tr '\n' ';') changes: $(grep -h '"changes"' "$d"/*.json | sort | uniq -c | sed 's/ *"changes": *//; s/,$//' | tr '\n' ';')"; done
for d in "$B" "$A"; do echo "the cut the records in $d say they read: $(grep -h -A4 '"cut"' "$d"/upper_lip_row.json | tr -d ' \n' | cut -c1-40); the tools' ends there: $(for l in "$d"/*.log; do n=$(basename "$l" .log); echo -n "$n: $(tail -1 "$l" | cut -c1-90 | tr '\n' ' ') | "; done)"; done
echo
echo "== THE LEAVES A ROW HANGS ON (before -> after; a leaf that is not listed did not move) =="
python3 -B "$HERE/records_differ.py" "$B" "$A" /met /notMet leftQuarterOverMiddle heightAtTheMiddleAsAShareOfTheWidth greatestHeightAsAShareOfTheWidth /share columnsWithASeam columnsWithTheUpperRow offOneCurveGreatestAsAShareOfTheColumns againstTheCopy widthPx theUpperRowsWidthPx OverTheWidth allTheSkinAgainstTheMouthsParts theSkinBeforeTheLine
echo
echo "== EVERY LEAF THAT DIFFERS =="
python3 -B "$HERE/records_differ.py" "$B" "$A"
