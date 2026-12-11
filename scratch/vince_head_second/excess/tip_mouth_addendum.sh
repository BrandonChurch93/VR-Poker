#!/bin/bash
# tip_mouth_addendum.sh -- writes ADDENDUM AC of the NOT MET file: the text read tip_mouth (its words whole, its output whole, no line cut) and
# lines in words whose quoted text and numbers this script checks to stand in the output or in the earlier prints (grep -F); if one does not
# stand it prints NOT FOUND and exits 1. No picture is opened. No bar.
D=/tmp/vh/u1; O=$D/tip_mouth.out; W=$D/tip_mouth_words.txt; T=/tmp/vh/excess/tip_colour.print.txt; Z=/tmp/vh/excess/not_met_table.grade_share.print.txt; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $O '1504:' 'float hfMouthOut = smoothstep(0.75, 1.15, length(hfMouthD));' '* (hfShadow * hfFelt * hfDownCap * hfPitchCap * hfMouthOut);' 'vec3 hfMouthD = (vHeadRestPos - vec3(${mcx.toFixed(4)}, ${mcy.toFixed(4)}, ${mcz.toFixed(4)})) / vec3(${mrx.toFixed(4)}, ${mry.toFixed(4)}, ${mrz.toFixed(4)});' '1491:                ? `mix(0.806, ${headFeltStrength.toFixed(3)}, smoothstep(-0.045, -0.005, vHeadRestPos.y))`' 'float vmScale = mix(1.0, 0.11, step(0.99, vMouthInside));' '1454:                  "  float sgMouthKeep = 1.0 - smoothstep(0.75, 1.15, length(sgMouthD));",' '1460:                        "  float sgMask = max(sgOrigMask, sgCreaseMask) * (1.0 - sgMouthKeep);",' '1344:          const [mcx, mcy, mcz, mrx, mry, mrz] = skinSpec.mouthBox;' 'float hfShadow = smoothstep(${skinSpec.shadowHi.toFixed(3)}, ${skinSpec.shadowLo.toFixed(3)}, hfDirectY);' 'float hfDownCap = 1.0 - ${skinSpec.downCap.toFixed(3)} * ' 'smoothstep(-0.10, -0.70, hfN.y)' 'occlusion (without regard to case): 0 lines' 'aoMap (without regard to case): 0 lines' 'vignette (without regard to case): 0 lines' 'darken (without regard to case): 2 lines: 788 809' 'shadow (without regard to case): 94 lines' '1816 lines, 99584 B' 'mouthBox: 5 lines: 51 139 155 168 1344' 'vHeadRestPos: 17 lines' '155:    mouthBox: [0.0, -0.102, 0.010, 0.036, 0.012, 0.018],' '1357-          const headFeltStrength =' "locked at 0.0 (no \`_HEAD_AO\` darkening)" 'darkening switch stays OFF on that head.'
chk $T '145:     feltStrength: 0.419,' '146:     feltStrengthFilm: 0.533,' '149:     shadowHi: 0.36,' '150:     shadowLo: 0.02,' '151:     downCap: 0.42,' '154:     feltFloor: 0.55,' '147:     feltLo: -0.24,' '148:     feltHi: 0.52,'
chk $Z 'H1 close rough: the middle of m_g IN THE BAND 0.998' 'H1 close film: the middle of m_g IN THE BAND 0.997' 'IN THE BAND: px read 1342 | the middle of m_g 0.998, of m_b 0.998, of O 1.000, of M 1.000' 'IN THE BAND: px read 1184 | the middle of m_g 0.997, of m_b 0.998, of O 1.000, of M 1.000'
[ $bad = 0 ] || exit 1
echo "ADDENDUM AC TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by tip_mouth_addendum.sh. The TEXT read tip_mouth, named to the lead in Report 287"
echo "as read (i): the lines of the export's src/world/lights.ts (the tree the kept lit stills were drawn on) that use the mouth's box or the"
echo "rest place. A read of text alone: no picture opened, no make, no draw, no build, no test. NO BAR IS MOVED AND NO ROW IS CALLED MET. No"
echo "file of any tree is changed. The file is not mine; I mend nothing. No word is said on how a still reads to the eye. What a line DOES is MY"
echo "READING of the text (STATED by the file); the counts and the lines are MEASURED by the run below."
echo
echo "PART 1. THE LINES IN WORDS, each quoted text and number checked by this script to stand in the output below or in the earlier prints:"
echo "1. M1 (written before the read): SO, by my reading. Line 1504 (the block world.lights:headSkinLight) adds to the head's indirect light a"
echo "   fill: the head's colour x (the felt lamp x a strength) x (hfShadow x hfFelt x hfDownCap x hfPitchCap x hfMouthOut), and hfMouthOut is"
echo "   smoothstep(0.75, 1.15, length((vHeadRestPos - centre) / radii)) with the centre and radii of skinSpec.mouthBox (line 1344), which for"
echo "   vince is line 155: [0.0, -0.102, 0.010, 0.036, 0.012, 0.018]. So a term made from the rest place and the mouth's box multiplies that"
echo "   fill: inside the box the fill is nothing, outside it whole. A WRITTEN STEP OF THE PAGE THAT DIMS BY REST PLACE CAN BE NAMED: line 1504's"
echo "   hfMouthOut. How much it dims at the band's px was NOT read by this read (the words say so)."
echo "2. Line 1491: for vince the fill's strength is mix(0.806, strength, smoothstep(-0.045, -0.005, vHeadRestPos.y)); the strength is"
echo "   feltStrength 0.419, and feltStrengthFilm 0.533 at the film tier (lines 145, 146; line 1357 begins the choice, its end is not in the"
echo "   print). A second term by rest place (the height alone); it is written as 0.806 low on the face, the strength higher up."
echo "3. Line 1494 (only where the game's own mouth is on, vinceMouthOn): the four lights x 0.11 where the part's mark vMouthInside is 0.99 or"
echo "   more. A term by the part's mark, not by rest place."
echo "4. The fill's other terms in line 1504 are made from the normal or from the direct light, not from the rest place: hfFelt (floor 0.55,"
echo "   edges -0.24 and 0.52, lines 154, 147, 148), hfDownCap = 1 - 0.42 x smoothstep(-0.10, -0.70, the normal's y) (line 151), hfPitchCap,"
echo "   hfShadow = smoothstep(0.36, 0.02, the direct light's Lum) (lines 149, 150)."
echo "5. (C): no line of the file holds occlusion, aoMap or vignette; 2 lines hold darken (788, 809), both in comments on Sal's head that STATE"
echo "   it locked at 0.0 and OFF. 94 lines hold shadow: their numbers alone are in (A), as the words say."
echo "6. ADDED AFTER THE READ, not in the words, a joining of two reads and no proof: hfMouthOut (line 1504) is written with the same centre,"
echo "   radii and edges as the grade's 1 - sgMouthKeep (lines 1454 and 1460; the teeth's and inside's marks aside). Addendum Z read the grade"
echo "   whole IN THE BAND (the middle of m_g 0.998 at close rough, 0.997 at close film, with the mask's other parts M at 1.000). If the model"
echo "   of addendum Z holds, the box's term stands at 1 on the band's px by those middles, and line 1504's hfMouthOut does not give the fall"
echo "   of the light's share k there. Whether the box lies where the lips of the placed pair are at rest: NOT read (I hold no rest place by"
echo "   px): UNKNOWN."
echo "7. WHAT k HOLDS, after this read: the lamp's own shade on the shape and the fill's terms by the normal and the direct light (word 4) are"
echo "   NAMED by the file; which of them gives the fall toward the line is NOT split: UNKNOWN."
echo
echo "PART 2. THE WORDS, whole: tip_mouth_words.txt ($(wc -l < $W) lines, $(wc -c < $W) B; one form; pushed before its tool existed):"
cat $W
echo
echo "PART 3. THE OUTPUT OF tip_mouth_read.sh, WHOLE ($(wc -l < $O) lines, $(wc -c < $O) B; one run, exit 0, stderr $(wc -c < $D/tip_mouth.err) B):"
cat $O
