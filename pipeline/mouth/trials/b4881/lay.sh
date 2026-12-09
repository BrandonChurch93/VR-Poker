#!/bin/bash
# lay.sh: B4881 (2): the hold trial laid in the fit's own sparse tree /tmp/wtsr1 as the ONE fit over Sal's head's new pair 12462df04: a merge of the fit
# branch c48b27190 with 12462df04 (not committed here), the tool's one change (jawHeld) and the recipe's one key, build.sh, laugh_strip.py, bytes_record.py,
# then Sal's file-read rows (vitest project unit; no browser file; no test file touched). One thing at a time.
H=12462df04b42f1ed643d1d90c858ee2ed434d1f0; O=/tmp/salB/hold; cd /tmp/wtsr1 || exit 1; rm -f $O/lay.done
git merge --no-commit --no-ff $H > $O/merge.log 2>&1; echo "merge rc $? (the two head files are expected to conflict)"; git status --short | grep -v node_modules
cp $O/tools/fit_mouth_first.py pipeline/mouth/fit_mouth_first.py; cp $O/sal.hold.json pipeline/mouth/fit/sal.json
bash pipeline/mouth/build.sh sal $H; echo "build rc $? $(date +%T)"
python3 pipeline/mouth/laugh_strip.py public/assets/men pipeline/mouth/built/sal.laughstrip.json; echo "laugh_strip rc $? $(date +%T)"
python3 pipeline/mouth/bytes_record.py sal $H; echo "bytes_record rc $? $(date +%T)"
for f in pipeline/blender/sal/sal.json sound/sounds.json script/lines.json script/moments.json script/shop_events.json audio/FORMAT.json public/audio/manifest.json; do mkdir -p $(dirname $f); [ -f $f ] || git show HEAD:$f > $f; done
S=$(date +%s)
node node_modules/vitest/vitest.mjs run --project unit tests/head.sal- tests/scene.sal.lip-rim tests/scene.sal.lip-seam-parity tests/scene.sal.rough- tests/scene.sal.mouth-drawn tests/pipeline.mouth.bytes tests/faces.sal- --reporter=default --reporter=json --outputFile=$O/rows.json > $O/rows.log 2>&1
echo "rows exit $? wall $(( $(date +%s) - S )) s $(date +%T)"
echo done > $O/lay.done
