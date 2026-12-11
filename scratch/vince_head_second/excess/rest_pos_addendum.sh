#!/bin/bash
# rest_pos_addendum.sh -- writes ADDENDUM AF of the NOT MET file: the text read rest_pos (its words whole, its output whole, no line cut), and
# lines in words whose quoted pieces this script checks to stand in the output (grep -F); if one does not stand it prints NOT FOUND and exits 1.
# No picture is opened. No bar.
D=/tmp/vh/u1; W=$D/rest_pos_words.txt; O=$D/rest_pos.out; bad=0
chk () { for n in "$@"; do grep -qF -- "$n" $O || { echo "NOT FOUND in $O: $n"; bad=1; }; done; }
chk '1388:              `{\n  vHeadRestPos = position;\n  vec4 hfWp = vec4(transformed, 1.0);' "(1) lines of src/world/lights.ts that hold vHeadRestPos: 17" "  files with such a line: 0" "(3) lines of src/world/lights.ts that hold attribute, setAttribute or getAttribute: 5" "  files with such a line: 4" "src/faces/body.ts:64:  head.root.scale.set(1, 1, 1);" "src/scenes/sal/puppet/draw.ts:129:    head.scale.setScalar(p.headRadius);" "float ulYLo = mix(-0.092, -0.105, ulCorner);" "float ulZ = smoothstep(0.020, 0.048, vHeadRestPos.z);" "reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(0.45, 0.39, 0.35) * uHeadFeltLamp * ulMask;" "files under src taken in: 340"
[ $bad = 0 ] || exit 1
echo "ADDENDUM AF TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by rest_pos_addendum.sh. The text read rest_pos: the lines of the"
echo "export's src that write the page's rest place of a point (vHeadRestPos). Text alone: no make, no draw, no build, no test; no picture opened;"
echo "no file changed. NO BAR IS MOVED AND NO ROW IS CALLED MET. What a line says is STATED by the export's file; the counts are MEASURED by the"
echo "run below; which of P1 to P3 holds is MY READING of the printed lines."
echo
echo "PART 1. THE LINES IN WORDS, each quoted piece checked by this script to stand in the output below:"
echo "1. P1 BY MY READING, AS FAR AS THE SHADER'S TEXT GOES: line 1388 writes 'vHeadRestPos = position;' as the first statement of its block,"
echo "   before 'transformed' is used; no other of the 17 lines assigns it (the others read it or declare it). No other file of the 340 taken"
echo "   in under src holds the name (files with such a line: 0)."
echo "2. THE LOADER: (4) printed lines in 4 files, so by the words it is left UNKNOWN whether the geometry's numbers are changed before the page"
echo "   draws. Of the lines printed, by my reading none moves or scales the geometry of vince's head: src/faces/body.ts line 64 sets a root's"
echo "   scale to (1, 1, 1); the others are in src/scenes/sal and src/ui/words3d.harness.ts. The search took only lines that hold the word head"
echo "   or Head: a change written without that word on its line is NOT found by it."
echo "3. So addendum AE's assumption stands by the shader's text (P1) and is not settled for the loader: UNKNOWN."
echo "4. SEEN IN THE SAME PRINT, NOT ASKED OF IT: line 1498 writes a block that adds light (reflectedLight.indirectDiffuse +=) by rest place:"
echo "   in y from ulYLo = mix(-0.092, -0.105, ulCorner) upward, in z from 0.020 to 0.048 upward, by the normal's y and by hfShadow. Addendum AE"
echo "   has the lips' line at y -0.1054 (rough) and -0.1052 (film), z 0.0590 and 0.0586 by the middle. Whose block it is (the line before it)"
echo "   and what it gives on the columns' rows: NOT read here; it is the next read I name (upper_lip), words before tool."
echo "5. I mend nothing; the file is the light's owner's; I name nothing to him."
echo
echo "PART 2. THE WORDS, whole: rest_pos_words.txt ($(wc -l < $W) lines, $(wc -c < $W) B; one form; pushed before its tool existed):"
cat $W
echo
echo "PART 3. THE OUTPUT OF rest_pos_read.sh, WHOLE: $(wc -l < $O) lines, $(wc -c < $O) B; exit 0, stderr 0 B (read on screen at the run):"
cat $O
