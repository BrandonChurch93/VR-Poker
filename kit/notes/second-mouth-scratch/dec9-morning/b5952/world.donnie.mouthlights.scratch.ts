// B3074 (3), B3108: the page's own counts on Donnie's upper teeth at his laugh's peak, close (1600 x 900 at 26.3
// degrees, as the readers' sheets m110 and m122 hold him), on both tiers. Up to 769825d7 from the seat's eye; since
// B3429 (2) and B3495 (2) from his face's front, the seat's numbers beside: see (10) below.
//
// The page draws him twice with the same face held: once as it stands (his lamps), once with the paint of his head alone
// SCRATCH COPY (B5952 (2), the second mouth's builder): tests/world.donnie.mouthpage.test.ts of bcbbbe7c with ONE reading added and no bar touched:
// the row's picture drawn again with one light of the scene lit at a time (every other light held at 0 on its own object in the page,
// by a property that takes no writing while the picture is drawn, then put back). No line of src/world/lights.ts is changed. Not a test to land.
// (every material under donnie_head_mount swapped for one that takes no light, then put back). The second picture gives
// the upper row's outline whatever the light does to it; the counts are read on the first, inside that outline.
//
// (1) THE DARK OVER THE TOOTH TOPS (B3074 (3)): in each column of the row, the px under lum DARK that stand in one run
//     right above the first lit px of the tooth (lum LIT or more). The copy of F3 holds 0 (reader ka7 on sheet m110, who
//     counts 199 to 510 px on the six cells of that sheet: rough 510, 416, 398; film 275, 199, 212). The bar is the
//     copy's 0; it is the lead's to set.
// (2) THE SLITS, the page's count (B3108 (ii)): the columns of the row (SLIT_ENDS at each end left out) whose light,
//     as a mean over the column's own stretch of the outline, is under SLIT_SHARE of the row's median. A bar for rough
//     (0 columns); on film a reading with no bar until a reader sees slits on film.
//
// (3) THE ENDS OF THE ROW (B3074 (3), ka7's (b)): the light of the row's end bands (a sixth of its columns at each end)
//     over the light of its middle third. In the copy the end teeth dim into the shade (ka7 on m110: Lum 133 at the
//     left and 114 at the right against 158 in the middle: 0.84 and 0.72); in the cells he reads 166 to 172 and 168 to
//     173 against 199 on rough, 188 to 194 and 162 to 166 against 185 to 186 on film. The two bars are the copy's two
//     shares, their builder's proposal and the lead's to set. Beside it, no bar: the bands' height against the middle's.
//     NOT a row here: how far the row ends from each corner; by ka7's count that is near the copy's (16 and 14 px on
//     rough, 16 and 13 on film, against the copy's 16 and about 20).
//
// (4) THE ROW INTO ITS CORNERS (B3197's addition, reader ka7 on sheet m145: in every built column the row is "a bar of
//     one height end to end" that "stops square and bright", where the copy's teeth shrink and darken into the corners).
//     Two rows a tier: (a) the height of the end bands (a sixth of the columns) over the middle third's, no more than
//     the copy's 0.61 at the picture's left and 0.76 at its right; (b) the light of the outermost END_FALL_COLUMNS
//     columns over the light of the same count of columns END_FALL_PX px further in, no more than the copy's 0.78 and
//     0.75. The copy's four numbers are their builder's own read of the copy of F3 (the connected region round its
//     middle tooth with green over 0.70 of red and Lum over 60 and over 95: heights 0.60 to 0.61 and 0.75 to 0.76,
//     light 0.77 to 0.78 and 0.72 to 0.75; outer columns' height over the inner ones' 0.44 to 0.45 and 0.49 to 0.53,
//     printed here with no bar). Their builder's proposal, the lead's to set.
//
// (5) THE ROW'S OWN LIGHT (B3215 (4)(b)): the mean Lum of the row over its outline, as lit, no more than the copy's 155
//     (readers ka7 and tz4 on sheets m140 and m145: 153 and 155 against 201 to 219 in the built cells; their builder's
//     read of the copy 155 to 156). Printed beside it with no bar: the same px on the paint-alone picture, which says
//     how much of the lit number is the teeth's own colour before any lamp.
//
// THE OUTLINE (B3249 (1), lead, Dec 7, 2026, 10:23 PM MT: "yes; the reader alone, no bar touched"; B3270 (1), 10:48
// PM MT: "from the test's commit on the rows read by the teeth_upper node's outline. The paint outline stays one
// commit longer as a print without a bar, so the two stand side by side once in the log, then it goes."). The row's
// outline is drawn: a third picture with his teeth_upper draw in flat white and every other draw of his head in flat
// black (each with its own picture kept, for what it cuts away). As first written the outline was the paint-alone px
// over Lum 0.55 of 255 with saturation under 0.3, which hangs on the teeth's own colour: a row as dark as the copy's
// (Lum 155) with shaded ends loses px from it (a trial at teethLight 0.55: 1,621 px for 1,766, the row's light 183.3
// for 174.4, the left's fall 0.975 for 0.773). Since 91929f4d every row stands on the node's outline. For one commit
// (087864df) the same counts by the paint outline were printed beside them with no bar; that print is taken out
// here, as ruled, and the paint-alone px outline with it.
//
// (6) THE NOTCHES (B3270 (5), lead: "the copy's row runs corner to corner in whole rounded teeth ... one tooth right of
//     the middle hangs lower than its neighbours as a point ... Say what the hanging point is ... when you write the
//     notches' row"). A low point of the lower edge is a column, or a level run of columns, with a higher edge at both
//     sides: a tooth's tip between two notches. The copy of F3 by the same rule (their builder's read of its outline
//     at Lum over 90, 100, 110 and 120, each time): 7 low points, at y 69, 73, 75, 77, 77, 75 and 73 of its box from
//     the picture's left to its right, so its tips rise to the middle and fall again and none stands under both of
//     its neighbours. The row (B3292 (1), lead, Dec 8, 2026, 12:03 AM MT: "at least 6 and at most 8 low points
//     along the upper row's lower edge, on both tiers. Reason: your measure counts 7 in the copy and mo2's, by another
//     measure, counts 6; a bar of exactly 7 would hang on one measure; 6 to 8 holds under both.").
//     A second row beside it (B3292 (2): "no step of 3 px or more along that edge and no point hanging under it.
//     Reason: mo2 measured 3 such steps and a point at x 186 to 187 in three of the four kinds and none in the
//     copy"): a step is two neighbouring columns whose lower edges stand STEP_PX or more apart; a point is a low
//     point no wider than POINT_COLUMNS columns; both are counted inside the row, the outermost 8 in 100 of its
//     columns at each end left out (the copy's outline at Lum over 90 steps 3 px in its very last column, where the
//     row runs out). The copy: 0 steps and 0 points at each of the four Lum cuts (its low points inside the row are 5 to 15 columns
//     wide; the one of 1 to 4 columns stands in its left end's 8 in 100). What the points are (their builder's scratch read on rough, Dec 7, 11:51 PM
//     MT): the tips of the piece's own canines, each authored as ONE point 0.9 mm under the points beside it (rough's
//     piece: x 17.0, y 0.08 and x -16.8, y 0.07 between points at y 0.98). With that one point at x 17.0 raised to
//     0.98 and nothing else changed, the low point right of the middle (x 186 to 188 of the box) is gone and the one
//     at the left stays; the tree's fit on the piece as authored writes the tree's own bytes (5d6a8020f537). So the
//     point is neither the arc's seam nor a notch trial nor the lining.
//
// (7) THE CORNERS (B3270 (3)(b); B3292 (3), lead: "The copy's shaded end teeth ARE read by the threshold as it is, the
//     same on the copy and on the build. Reason: a row can only repeat a measure that needs no hand-drawn outline
//     ... The bar is the copy's own 0.12 left and 0.21 right, each within 0.04, red first. One guard: the build
//     does not meet it by cutting the row short; the last teeth fall into shade as the copy's do"). One rule for
//     the copy and the build, on the picture as lit: the row is the px with Lum over CORNER_ROW_LUM and green over
//     CORNER_ROW_GREEN of red that hang together (by their sides) with a px inside its middle tooth (here: the middle
//     column of the node's outline, halfway down it). From the row's outermost column, on each y of that column's
//     span and 1 px over and under it, outward: up to CORNER_SKIP px that are neither row nor dark, then the dark
//     px (Lum under DARK) to their end; the gap is the median over those y's (0 where no dark is met) and its
//     share is the gap over the row's width and both gaps. The copy of F3 by the same rule (their builder's
//     /tmp/s69/gap2.py, seed px (155, 66) of its box): row x 96 to 213 (118 px), gaps 15.5 and 27 px of a mouth of
//     160.5 px: 0.097 and 0.168 of the mouth, the row 0.735 of it. The bars (B3314 (1), lead, Dec 8, 2026, 12:32 AM
//     MT: "Row (3)'s bars are the copy's own reading by the row's own rule: 0.097 left and 0.168 right, within 0.04,
//     at the file's own DARK of 70. The 0.12 and 0.21 were your 'copy plus 0.02' and leave the copy outside its own
//     band; no row may fail its own copy. ... Print the gaps at cuts 60, 70 and 80 for the copy and the build beside
//     the bar, since the copy's right gap hangs on the cut."). The copy's gaps at the three cuts, left and right:
//     14.5 and 0 px at 60, 15.5 and 27 at 70, 16.5 and 30.5 at 80. The guard (B3314 (2): "The guard gets its own
//     count in row (3): the row's width over the mouth's width, read by the same rule on the copy ..., within 0.04.
//     The fall row stays beside it."): the copy's 0.735, so that the corners are not met by a row cut short.
//
// (9) THE TAPER (B3304, lead, Dec 8, 2026, 12:16 AM MT: "The upper row does not thin toward its ends: left tenth over
//     middle tenth 0.79 to 0.83 against the copy's 0.44 ... The order after B3292's notches: the ends' taper (row red
//     first: end height over middle height against the copy's 0.44)"; B3314 (5): "Write your taper row on tenths as
//     you said and print the copy by your own read beside it; the bar is the copy's by the row's own rule, not my
//     0.44."). One rule for the copy and the build, the row as lit of (7): a column's height is its px of the row;
//     the mean height of the leftmost tenth of the row's columns and of the rightmost tenth, each over the mean
//     height of the middle tenth. The copy of F3 by the same rule (their builder's /tmp/s69/copytenth.py): 118
//     columns, a tenth 12: 7.4 and 11.7 px over 16.8 px: 0.443 and 0.697; its end columns 2 and 8 px. At other Lum
//     cuts the copy reads 0.458 and 0.711 (90), 0.388 and 0.745 (110), 0.317 and 0.525 (120). Reader tz4 on sheet
//     m166, by his own rule: 0.44 and 0.70. The bar: within TAPER_WITHIN of the copy's two, their builder's
//     proposal after the outer 8 in 100's 0.06 (B3270 (3)(a)); the lead's to set.
//
// (8) THE INSIDE'S BLACK, a print with no bar (B3304 (1), lead, Dec 8, 2026, 12:16 AM MT: "the inside is flat black, 3,971 to
//     3,988 px at exactly 0,0,0, where the copy's is dark red (56,18,17) with a lit pink floor. I asked the light
//     whether it is his tree or your piece's material"): the px of the box at exactly 0, 0, 0 as lit, the mean colour of
//     the same px on the paint-alone picture, and how many of them are 0, 0, 0 there too; and as a share (B3314 (4):
//     "count a share of the opening, not raw px") of the dark inside, the px under DARK that hang together with the
//     px straight under the row's middle column. And which draw stands at those px (B3314 (4): "by the parts' own
//     draws say whether those px are your hollow's paint or no part at all"): a fourth picture with every draw of his
//     head flat in a colour of its own, the head's points by their _PART.
//
// (10) THE EYE (B3429 (2), lead, Dec 8, 2026: "If the place holds from the face's front, the turn's knob is dropped and
//     the rows whose bars were read off the copy are read from the face's front, with the seat's number printed
//     beside"; B3495 (2), lead, Dec 8, 2026, 3:25 AM MT: "The committed rows read from the face's front on both tiers;
//     the seat's numbers printed beside on rough; on film only by the env knob in a second run by hand, not in the
//     gate. No limit lengthened."). The copy of F3 holds him from his face's front; the seat sees him turned by what
//     his headShare leaves. So since this commit every row of this file is read from his face's front: the seat's eye
//     turned about the aim, at the seat's own distance and height, onto his head's forward line (the +z column of his
//     head draw's world matrix at the page's own still; 16.7 degrees at headShare 0.6, 8.9 at 0.8). His look stays on
//     the seat's eye, the box and the angle stay. No bar is moved by this. On rough the same counts from the seat's eye
//     are printed beside each row with no bar (a second set of pictures, about 20 s). On film they are not drawn in the
//     same run: a film run draws for 274 to 359 s before its first row answers and a row's limit is 480 s.
//     DONNIE_MOUTHPAGE_EYE=seat reads this whole file from the seat's eye as it was read up to 769825d7, by hand.
//     The describe's name says the eye and holds neither tier's word, since a run picks its tier by -t.
//
// (11) THE OUTLINE'S PX OUTSIDE HIS HEAD (B3495 (3), lead: "first the outline picture from the face's front at 0.6 to
//     name the px at x 0 to 14; then the row red first on the commit it fails on; then the mend that takes only px
//     hanging together with the row."). The outline picture blackens the draws of his head only, and a px counts as
//     tooth when that picture is over Lum 127 there. From his face's front at headShare 0.6 the box's left edge holds
//     the room's wall beside his hair (about 161, 122, 92: Lum 128), and the outline takes it: x 0 to 14 on rough,
//     x 0 to 13 on film (their builder's read, Dec 8, 2026, 3:30 AM MT). The row counts the px the outline takes that no
//     upper tooth lights: the same colour (each channel within 8) in the outline picture and in a fifth picture
//     drawn for this row alone, the outline picture with his upper teeth flat black as well. A px his upper teeth
//     cover by 8 in 255 or more differs between the two, whatever stands behind it; a px they do not cover is the
//     same in both. (The parts' picture cannot stand in for the fifth: a px half tooth, half hollow is 128, 128, 128
//     in the outline picture and in the parts' picture alike, one such px a column along the row's lower edge; the
//     first draft of this row counted them, 59 px from the seat on the tree's own head, and was not committed.)
//     Red on the commit that brought it (the row file's own log names it).
//     THE MEND (the lead's word in B3495 (3), given once the px were named and the row seen red): the outline takes
//     only the px that hang together, by their sides, with his upper row. Of the pieces of px over Lum 127 of the
//     outline picture inside the box, the row is the piece holding the most px that an upper tooth lights (not the
//     same in the two pictures). Every column of that piece counts; the old rule, which left out a column whose first
//     px over the cut stood under the middle of all such px in the box, goes with it, since it stood on the same px
//     the room could add to. No bar is moved. What the outline leaves out is printed with no bar: px, pieces, and how
//     many of those px an upper tooth lights (a tooth standing apart from the row would show there).
//
// A trial head can be laid under the page without touching the tree: DONNIE_MOUTHPAGE_ROUGH=/path/head.glb and
// DONNIE_MOUTHPAGE_FILM=/path/head.glb (the page is then served that file as his head of that tier; the row says so).
import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

const W = 1600;
const H = 900;
const SEAT_EYE = [0, 1.25, 0.898] as const;
const AIM = [0.827, 1.26, 0] as const;
const FOV = 26.3;
/** His laugh's peak as the unit rows and the readers' sheets hold it (F1.31's widest mouth). */
const LAUGH_PEAK: Record<string, number> = { jawOpen: 0.6, mouthSmileLeft: 1.0, mouthSmileRight: 1.0, cheekSquintLeft: 0.75, cheekSquintRight: 0.75, mouthLowerDownLeft: 1.0, mouthLowerDownRight: 1.0, mouthUpperUpLeft: 0.25, mouthUpperUpRight: 0.25, browOuterUpLeft: 0.34, browOuterUpRight: 0.38, browInnerUp: 0.36 };
/** The part of the picture that holds his mouth at this camera (px). */
const BOX = { x0: 642, y0: 443, x1: 962, y1: 661 } as const;
const DARK = 70;
const LIT = 90;
const SLIT_SHARE = 0.8;
const SLIT_ENDS = 6;
const DARK_OVER_TOPS_BAR = 0;
const SLIT_COLUMNS_BAR = 0;
/** The copy's end bands over its middle by reader ka7 on sheet m110 (Lum 133 and 114 against 158), left and right in the picture. */
const END_LIGHT_LEFT_BAR = 0.84;
const END_LIGHT_RIGHT_BAR = 0.72;
/** B3141: the longest level run of the upper row's lower edge. Reader mo2 on sheet m122: 37 px in every column of the lot against 14 px in the copy of F3. */
const LEVEL_RUN_BAR = 14;
/** B3197's addition: the end bands' height over the middle third's, and the light of the outermost columns over the columns 20 px further in; the copy of F3 by their builder's read. */
const END_TALL_LEFT_BAR = 0.61;
const END_TALL_RIGHT_BAR = 0.76;
const END_FALL_COLUMNS = 5;
const END_FALL_PX = 20;
const END_FALL_LEFT_BAR = 0.78;
const END_FALL_RIGHT_BAR = 0.75;
/** B3747 (2), the lead, Dec 8: "The bar of a mean Lum of 140 to 155 is withdrawn by me: it passes the cell two readers put farther from the copy
 *  and fails the one they put nearer, because the copy stands under another light. Restated as the readers measured it: the upper teeth's mean Lum
 *  over the lower lip's mean Lum, on film at the laugh from his face's front, within 0.05 of the copy's read by the same rule". The copy's number is
 *  read off a copy in /tmp (never the approved folder) by pipeline/mouth/teethlip.py: upper strip 1,857 px at a mean Lum of 157.1,
 *  lip box x 142 to 174, y 125 to 146 of the sheet's cut at 135.1 (reader m2 on sheet m245: 157.1, 136.2, 1.154; reader mo2: 1.12 to 1.17). */
const TEETH_OVER_LIP_COPY = 1.163;
const TEETH_OVER_LIP_WITHIN = 0.05;
/** B3766 (1), the lead: "the readers' weights (0.299, 0.587, 0.114), as you plan, since the band 1.10 to 1.20 was read with them. The title says so, and the
 *  page's weights' number (1.203 on the copy) is printed beside as data." No bar stands on this number. */
const TEETH_OVER_LIP_COPY_PAGE_WEIGHTS = 1.203;
/** B3788 (4), the lead: "push it red with both numbers in its title"; B3747 (2): "print the base's number beside it". The base is the carried film head
 *  b48f5f03 as the row read it on e0b1b4f52 (the whole gate, 9:26 to 9:34 AM MT, Dec 8): 1.093 by the readers' weights, 1.132 by the page's. Words of the
 *  title only: no bar stands on them, and the row's print gives the number of the head it is run on. */
const TEETH_OVER_LIP_BASE = 1.093;
const TEETH_OVER_LIP_BASE_PAGE_WEIGHTS = 1.132;
/** B4766 (1), the lead, Dec 9: "the row is split in two. (a) The teeth against the lip's TOP BAND, the band the four readers took, written out in
 *  teethlip.py as a second rule (the middle fifth of the opening's width, about 0.05 W high, from 3 px under the lower teeth), within 0.05 of the
 *  copy's by the same rule ... (b) The lip's own fall, the top band over the row's old box, within 0.05 of the copy's ... NOT yours; I name it to
 *  Donnie's head. The old row's text stays in the file as (b)'s history; no number of it is dropped." Why: readers w1, tz4, mo2 and x1 on sheets
 *  m371 and m372 read the copy's teeth over its lip at 1.00 to 1.02 in a band right under the lower teeth, where the old row's box (the middle 0.7
 *  of the lip's height, down toward the crease) reads 1.163; the copy's lip falls from its top band to that box, his far less. The copy's numbers
 *  are read off the copy in /tmp by pipeline/mouth/teethlip.py's second rule, 12:2x AM MT, Dec 9: top band x 142 to 174, y 123 to 130 of the
 *  sheet's cut (8 rows) at a mean Lum of 159.4; teeth 157.1 over it 0.986 (by the page's weights 1.017; reader tz4 by those weights 1.01); the
 *  band over the old box's 135.1 is 1.180 (by the page's weights 1.183). In the lead's word the two stood as 0.996 and 1.167: those are my counts
 *  in reader w1's boxes (x 135 to 180, y 123 to 132), not the written rule's; the rule's own numbers are used, as "by the same rule" says.
 *  B4788 (2), the lead, Dec 9: "By the written rule the copy reads 0.986 (the teeth over the top band) and 1.180 (the band over the old box); my
 *  0.996, 1.167 and 1.057 are withdrawn."
 *  ROW (a) IS A GUARD ROW, NEVER SEEN RED (B4788 (3), the lead: "Row (a) reads 0.952 and passes on its first read: it stays as a guard row, named
 *  in the file as never seen red, and is not counted as a row seen failing"). Its first reads, all on 93f81f2d5 (dc3a685a3 with the line's tip
 *  0c9c5c51d), Dec 9: fs1 0.952 (167.0 over 175.4, 12:36 AM MT), fs3 1.001 (175.7 over 175.4, 12:42 AM), the tree's own 1.015 (178.1 over 175.4,
 *  12:52 AM): each within 0.05 of 0.986. No head has been read failing it; it is not a row of rule 6 for any mend.
 *  SEEN RED ONCE, ON A SCRATCH COPY (B4866 (3), the lead: "see it red once on a scratch copy before any gate"; B4896 (2): "Write in the row's
 *  head that fs1hb stands 0.002 from the bar; the bar is not moved"). On d4ab7eb66 (e34b91756 with the line's tip 0c9c5c51d), Dec 9: a scratch
 *  copy of fs1hb whose teeth_upper COLOR_0 is times 0.85 on all 804 points (sha256 0e97216a, in no commit, never a kind) reads 0.884 (157.4 over
 *  178) and fails, 3:42 AM MT; fs1 (c2ba657f) 0.952 passes, 3:18 AM; fs1hb (5aea7f83) 0.938 passes, 3:04 AM. The row passes from 0.936 to
 *  1.036, so fs1hb STANDS 0.002 FROM THE BAR. The bar is not moved. No kind of the tree has been read failing it.
 *  ROW (b) is the head's (B4788 (4): "it goes to Donnie's head by name; you change nothing for it"): red at 1.114 on all three reads above. */
const TEETH_OVER_LIPTOP_COPY = 0.986;
const TEETH_OVER_LIPTOP_WITHIN = 0.05;
const TEETH_OVER_LIPTOP_COPY_PAGE_WEIGHTS = 1.017;
const LIP_FALL_COPY = 1.18;
const LIP_FALL_WITHIN = 0.05;
const LIP_FALL_COPY_PAGE_WEIGHTS = 1.183;
/** B3215 (4)(b): the copy's upper row, mean Lum over its outline (readers ka7 and tz4: 153 and 155). */
const ROW_LUM_BAR = 155;
/** B3270 (2), lead: "Row (b) gets a floor beside its ceiling so that a row darker than the copy reads red too: as lit at
 *  least 140 and at most 155 on the upper row." */
const ROW_LUM_FLOOR = 140;
/** B3270 (3)(a), lead: "the outer 8 percent's height within 0.06 of the copy's 0.39 / 0.64". The copy's two numbers are
 *  their builder's read of it (/tmp/s69/copyends2.py: 0.39 and 0.64 to 0.65 of the middle third's height). */
const OUTER_TALL_LEFT_COPY = 0.39;
const OUTER_TALL_RIGHT_COPY = 0.64;
const OUTER_TALL_WITHIN = 0.06;
/** (6), B3292 (1): the low points along the upper row's lower edge; the copy reads 7 by this file's rule, 6 by reader mo2's. */
const LOW_POINTS_FLOOR = 6;
const LOW_POINTS_CEILING = 8;
/** (6), B3292 (2): two neighbouring columns of the lower edge this many px apart or more are a step. */
const STEP_PX = 3;
/** (7), B3292 (3): the dark between each end of the row and the mouth's corner, as a share of the mouth's width. */
const CORNER_LEFT_BAR = 0.097;
const CORNER_RIGHT_BAR = 0.168;
const CORNER_WITHIN = 0.04;
/** (7), B3314 (2), the guard: the row's width over the mouth's width; the copy by the row's own rule, 118 of 160.5 px. */
const CORNER_ROW_SHARE_COPY = 0.735;
/** (7), B3314 (1), printed beside the bar: the gaps at these dark cuts too, the copy's and the build's. */
const CORNER_CUTS = [60, 70, 80];
const CORNER_COPY_GAPS = "14.5 and 0 px at 60, 15.5 and 27 at 70, 16.5 and 30.5 at 80";
const CORNER_ROW_LUM = 100;
const CORNER_ROW_GREEN = 0.7;
const CORNER_SKIP = 6;
/** (9), B3304, B3314 (5): the row as lit, the mean height of a tenth of its columns at each end over the middle tenth; the copy by the same rule. */
const TAPER_LEFT_COPY = 0.443;
const TAPER_RIGHT_COPY = 0.697;
/** (9): their builder's proposal, as the outer 8 in 100's (B3270 (3)(a)); the lead's to set. */
const TAPER_WITHIN = 0.06;
/** (6), B3292 (2): a low point no wider than this many columns, inside the row, is a tip drawn as a point. */
const POINT_COLUMNS = 4;
/** (10), B3429 (2), B3495 (2): the eye the rows are read from: his face's front, or with DONNIE_MOUTHPAGE_EYE=seat the seat's eye, a run by hand. */
const EYE: "front" | "seat" = process.env.DONNIE_MOUTHPAGE_EYE === "seat" ? "seat" : "front";
/** (11), B3495 (3): px of the outline that are the same in the outline picture and in that picture with his upper teeth black as well (each channel within this) are lit by no upper tooth. */
const STRAY_WITHIN = 8;
const STRAY_BAR = 0;

interface Read {
  columns: number;
  /** (12), B3747 (2): the upper teeth's mean Lum over the lower lip's, by the readers' Lum weights. */
  teethLip: { teeth: number; lip: number; ratio: number; pageRatio: number; colourRatio: number; colourTeeth: number; colourPx: number; under: string; wide: number; first: number; last: number; top: number; crease: number; box: number[]; lowerColumns: number; band: number; bandBox: number[]; bandRatio: number; bandPageRatio: number; lipFall: number; lipFallPage: number };
  first: number;
  last: number;
  outlinePx: number;
  rowLight: number;
  byLight?: { name: string; type: string; intensity: number; held: boolean; lum: number; lin: number }[];
  litLin?: number; paintLin?: number; backLum?: number;
  rowPaint: number;
  rowMedian: number;
  darkOverTops: number;
  darkBy: number[];
  darkPaintBy: number[];
  darkLitBy: number[];
  darkUnderBy: number[];
  darkInOutline: number;
  darkColumns: number;
  darkTallest: number;
  darkAboveOutline: number;
  slits: number[];
  slitsUnder07: number;
  ends: { columns: number; leftLight: number; rightLight: number; middleLight: number; leftTall: number; rightTall: number; middleTall: number; outerColumns: number; leftOuterTall: number; rightOuterTall: number };
  edge: { levelRun: number; fromX: number; y: number; lowPoints: number; lows: { from: number; to: number; y: number }[]; steps: { x: number; by: number }[]; ends: number[] };
  corner: { rowFirst: number; rowLast: number; rowPx: number; leftGap: number; rightGap: number; atCuts: [number, number, number][]; tenth: { columns: number; left: number; right: number; middle: number; endLeft: number; endRight: number } };
  black: { lit: number; paintToo: number; paint: [number, number, number]; inside: number; insideBlack: number; by: number[]; insideBy: number[]; insideColour: [number, number, number]; at: [number, number, number, number] };
  fall: { leftOuterLight: number; leftInnerLight: number; rightOuterLight: number; rightInnerLight: number; leftOuterTall: number; leftInnerTall: number; rightOuterTall: number; rightInnerTall: number };
  meshesSwapped: number;
  shapesSet: number;
  /** (10): the eye the pictures were drawn from, and how far it stands turned about the aim from the seat's eye. */
  eye: number[];
  turnDegrees: number;
  /** (11): px the outline takes that no draw of his head can be. */
  stray: { px: number; columns: number; first: number; last: number };
  /** (11), no bar: the px over the outline picture's cut inside the box that the outline leaves out, how many of them an upper tooth lights, in how many pieces. */
  leftOut: { px: number; own: number; pieces: number };
}

const runsOf = (xs: number[]): string => {
  const out: [number, number][] = [];
  for (const x of xs) { if (out.length && out[out.length - 1]![1] === x - 1) out[out.length - 1]![1] = x; else out.push([x, x]); }
  return out.map(([a, b]) => `${a}+${b - a + 1}`).join(" ") || "none";
};

async function readTier(tier: "rough" | "film"): Promise<{ read: Read; seat: Read | null; head: string }> {
  // B4417 (lead, Dec 8, 2026): the port is the one the machine hands out (freePort listens on port 0), not a number drawn from 4900
  // to 5299: that range holds 5060 and 5061, which the browser refuses (a run died there on net::ERR_UNSAFE_PORT at 127.0.0.1:5061).
  const port: number = await freePort();
  const srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], { cwd: ROOT, stdio: "ignore", detached: true });
  const stopSrv = () => { try { if (srv.pid) process.kill(-srv.pid); } catch { /* gone */ } };
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  try {
    for (let i = 0; i < 60; i++) {
      try { await fetch(`http://127.0.0.1:${port}/`); break; } catch { await new Promise((r) => setTimeout(r, 300)); }
    }
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    try {
      // the page's own src/world/lights.ts is served with one line added that names the scene's root on window
      await page.route("**/src/world/lights.ts*", async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (opts: unknown) => Promise<void> }) => {
        const resp = await route.fetch();
        const body = (await resp.text()).replaceAll(
          "while (rootObj.parent) rootObj = rootObj.parent;",
          "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
        );
        return route.fulfill({ response: resp, body });
      });
      const trial = tier === "rough" ? process.env.DONNIE_MOUTHPAGE_ROUGH : process.env.DONNIE_MOUTHPAGE_FILM;
      if (trial) {
        const buf = fs.readFileSync(trial);
        await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route: { fulfill: (opts: unknown) => Promise<void> }) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body: buf }));
      }
      await page.goto(`http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}`, { waitUntil: "domcontentloaded", timeout: 120_000 });
      await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), { timeout: 240_000 });
      await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
      const shoot = (front: boolean): Promise<Read> => page.evaluate(async (a: { front: boolean; stray: number; eye: number[]; aim: number[]; fov: number; shapes: Record<string, number>; box: { x0: number; y0: number; x1: number; y1: number }; dark: number; lit: number; share: number; ends: number; fallColumns: number; fallPx: number; cornerLum: number; cornerGreen: number; cornerSkip: number; cornerCuts: number[] }): Promise<Read> => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const win = window as any;
        const api = win.vrPoker;
        const w = api.state();
        w.tick = 1260; w.talk.speaking.length = 0;
        const m = w.men.Donnie;
        m.lineId = m.lastLineId = null; m.lineSince = m.lineUntil = 0; m.action = "idle"; m.actionSince = m.actionUntil = 0; m.temper = 0; m.tells = [];
        m.lookPoint = m.lookFromPoint = m.lookFromEyes = m.lookFromShoulders = m.lookFromStand = a.eye; m.lookSince = 1080;
        api.setCamera(a.eye, a.aim, a.fov);
        api.still("eyes");
        // the hook stands once the page has drawn
        const T = win.__THREE_REF, root = win.__WORLD_ROOT;
        if (!root || !T) throw new Error("the page gave no hook to its scene");
        const mount = root.getObjectByName("donnie_head_mount");
        if (!mount) throw new Error("no donnie_head_mount");
        // (10) from his face's front: the eye turned about the aim, at the seat's distance and height, onto his head's own forward line
        // (the +z column of his head draw's world matrix at the still just drawn); his look stays on the seat's eye
        let eyeUsed: number[] = a.eye, turnDegrees = 0;
        if (a.front) {
          const hd = mount.getObjectByName("head");
          if (!hd) throw new Error("no head draw under donnie_head_mount");
          hd.updateWorldMatrix(true, false);
          const el = hd.matrixWorld.elements as number[];
          const fx = el[8]!, fz = el[10]!, fl = Math.hypot(fx, fz);
          const sx = a.eye[0]! - a.aim[0]!, sz = a.eye[2]! - a.aim[2]!, dist = Math.hypot(sx, sz);
          if (!(fl > 1e-6)) throw new Error("his head's forward line stands upright");
          eyeUsed = [a.aim[0]! + (dist * fx) / fl, a.eye[1]!, a.aim[2]! + (dist * fz) / fl];
          turnDegrees = (Math.acos(Math.max(-1, Math.min(1, (sx * fx + sz * fz) / (dist * fl)))) * 180) / Math.PI;
          api.setCamera(eyeUsed, a.aim, a.fov);
        }
        const eyeSaid = eyeUsed.map((v) => +v.toFixed(4)), turnSaid = +turnDegrees.toFixed(1);
        // the face held against the page's own writing while the two pictures are drawn, then put back
        const meshes: any[] = [];
        mount.traverse((o: any) => { if (o.isMesh && o.morphTargetDictionary) meshes.push(o); });
        const kept = meshes.map((o) => o.morphTargetInfluences.slice());
        let shapesSet = 0;
        for (const o of meshes) for (const [k, i] of Object.entries(o.morphTargetDictionary as Record<string, number>)) {
          if (k in a.shapes) { o.morphTargetInfluences[i] = a.shapes[k]; shapesSet++; } else if (!k.startsWith("eye")) o.morphTargetInfluences[i] = 0;
        }
        const real = meshes.map((o) => o.morphTargetInfluences);
        meshes.forEach((o) => { o.morphTargetInfluences = new Proxy(o.morphTargetInfluences, { set: () => true }); });
        const pixels = async (url: string): Promise<Uint8ClampedArray> => {
          const img = new Image();
          await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("the still did not load")); img.src = url; });
          const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
          const g = c.getContext("2d")!; g.drawImage(img, 0, 0);
          if (img.width !== 1600 || img.height !== 900) throw new Error(`the still is ${img.width} x ${img.height}`);
          return g.getImageData(0, 0, c.width, c.height).data;
        };
        const oneLight: any[] = []; let litBack: Uint8ClampedArray | null = null;
        let lamps: Uint8ClampedArray, paint: Uint8ClampedArray; let meshesSwapped = 0;
        let mask: Uint8ClampedArray; let partsPic: Uint8ClampedArray; let noTeeth: Uint8ClampedArray;
        const swapped: [any, any][] = [];
        try {
          lamps = await pixels(api.still("eyes"));
          if (a.front) {
            // SCRATCH: one light at a time. The page writes each light's strength anew for every picture, so each light's own
            // `intensity` is held by a property that takes no writing; after the last picture the plain property is put back.
            const Ls: any[] = []; root.traverse((o: any) => { if (o.isLight) Ls.push(o); });
            const was: number[] = Ls.map((l) => l.intensity);
            const hold = (l: any, v: number): void => { Object.defineProperty(l, "intensity", { get: () => v, set: () => undefined, configurable: true, enumerable: true }); };
            try {
              for (let k = 0; k <= Ls.length; k++) {
                Ls.forEach((l, j) => hold(l, j === k ? was[j]! : 0));
                const pic = await pixels(api.still("eyes"));
                oneLight.push({ name: k < Ls.length ? (Ls[k].name || "(no name)") : "EVERY LIGHT AT 0", type: k < Ls.length ? Ls[k].type : "-", intensity: k < Ls.length ? was[k] : 0, held: Ls.every((l, j) => l.intensity === (j === k ? was[j] : 0)), pic, sum: 0, lin: 0 });
              }
            } finally {
              Ls.forEach((l, j) => { delete l.intensity; l.intensity = was[j]; });
            }
            litBack = await pixels(api.still("eyes"));
          }
          mount.traverse((o: any) => {
            if (!o.isMesh || !o.material) return;
            const bare = (mat: any): any => new T.MeshBasicMaterial({ map: mat.map ?? null, color: mat.color ? mat.color.clone() : 0xffffff, vertexColors: !!mat.vertexColors, side: mat.side, transparent: !!mat.transparent, opacity: mat.opacity ?? 1, alphaTest: mat.alphaTest ?? 0, toneMapped: false });
            swapped.push([o, o.material]);
            o.material = Array.isArray(o.material) ? o.material.map(bare) : bare(o.material);
            meshesSwapped++;
          });
          paint = await pixels(api.still("eyes"));
          {
            let upperDraws = 0;
            for (const [o, was] of swapped) {
              const up = o.name === "teeth_upper" || o.parent?.name === "teeth_upper";
              if (up) upperDraws++;
              const flat = (mat: any): any => new T.MeshBasicMaterial({ map: up ? null : (mat.map ?? null), color: up ? 0xffffff : 0x000000, side: mat.side, transparent: !!mat.transparent, opacity: mat.opacity ?? 1, alphaTest: mat.alphaTest ?? 0, toneMapped: false });
              o.material = Array.isArray(was) ? was.map(flat) : flat(was);
            }
            if (!upperDraws) throw new Error("no teeth_upper draw under donnie_head_mount");
            mask = await pixels(api.still("eyes"));
          }
          {
            // (8) the parts' own draws: every draw of his head flat in a colour of its own (the head's points by their _PART: skin white,
            // tongue red, gums green, hollow blue; the upper teeth yellow, the lower cyan, any other draw of his head magenta)
            const dressed: [any, any][] = [];
            for (const [o, was] of swapped) {
              const marks = o.name === "head" ? o.geometry.attributes._part : undefined;
              const up = o.name === "teeth_upper" || o.parent?.name === "teeth_upper", low = o.name === "teeth_lower" || o.parent?.name === "teeth_lower";
              if (marks) {
                const col = new Float32Array(marks.count * 3);
                for (let i = 0; i < marks.count; i++) { const q = Math.round(marks.getX(i)); col.set(q === 0 ? [1, 1, 1] : q === 3 ? [1, 0, 0] : q === 4 ? [0, 1, 0] : q === 5 ? [0, 0, 1] : q === 1 ? [1, 1, 0] : [0, 1, 1], i * 3); }
                dressed.push([o, o.geometry.attributes.color]);
                o.geometry.setAttribute("color", new T.BufferAttribute(col, 3));
              }
              const flat = (mat: any): any => new T.MeshBasicMaterial({ color: marks ? 0xffffff : up ? 0xffff00 : low ? 0x00ffff : 0xff00ff, vertexColors: !!marks, side: mat.side, toneMapped: false });
              o.material = Array.isArray(was) ? was.map(flat) : flat(was);
            }
            try { partsPic = await pixels(api.still("eyes")); } finally { for (const [o, c] of dressed) { if (c) o.geometry.setAttribute("color", c); else o.geometry.deleteAttribute("color"); } }
          }
          {
            // (11) the outline picture once more with his upper teeth flat black as well: what no upper tooth lights stays as it was
            for (const [o, was] of swapped) {
              const up = o.name === "teeth_upper" || o.parent?.name === "teeth_upper";
              const flat = (mat: any): any => new T.MeshBasicMaterial({ map: up ? null : (mat.map ?? null), color: 0x000000, side: mat.side, transparent: !!mat.transparent, opacity: mat.opacity ?? 1, alphaTest: mat.alphaTest ?? 0, toneMapped: false });
              o.material = Array.isArray(was) ? was.map(flat) : flat(was);
            }
            noTeeth = await pixels(api.still("eyes"));
          }
        } finally {
          for (const [o, mat] of swapped) o.material = mat;
          meshes.forEach((o, i) => { o.morphTargetInfluences = real[i]; for (let k = 0; k < kept[i]!.length; k++) o.morphTargetInfluences[k] = kept[i]![k]; });
        }
        const WW = 1600;
        const lum = (d: Uint8ClampedArray, x: number, y: number): number => { const i = (y * WW + x) * 4; return 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!; };
        const readBy = (): any => {
        const { x0, y0, x1, y1 } = a.box;
        // (11) the mend (B3495 (3)): the outline takes only the px that hang together, by their sides, with his upper row. Of the pieces of px over
        // Lum 127 of the outline picture inside the box, the row is the one holding the most px that an upper tooth lights (px not the same in the
        // outline picture and in that picture with his upper teeth black as well). Every column of that piece counts.
        const bw = x1 - x0;
        const pieceOf = new Int32Array(bw * (y1 - y0));
        const own = (x: number, y: number): boolean => { const i = (y * WW + x) * 4; return Math.abs(mask[i]! - noTeeth[i]!) > a.stray || Math.abs(mask[i + 1]! - noTeeth[i + 1]!) > a.stray || Math.abs(mask[i + 2]! - noTeeth[i + 2]!) > a.stray; };
        let pieces = 0, rowPiece = 0, rowOwn = -1, rowPx = 0, overPx = 0, ownPx = 0;
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
          if (pieceOf[(y - y0) * bw + (x - x0)] || lum(mask, x, y) <= 127) continue;
          pieces++; pieceOf[(y - y0) * bw + (x - x0)] = pieces;
          let nOwn = 0, nPx = 0; const stack = [x, y];
          while (stack.length) {
            const py = stack.pop()!, px = stack.pop()!; nPx++; if (own(px, py)) nOwn++;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
              const nx = px + dx, ny = py + dy;
              if (nx < x0 || nx >= x1 || ny < y0 || ny >= y1 || pieceOf[(ny - y0) * bw + (nx - x0)] || lum(mask, nx, ny) <= 127) continue;
              pieceOf[(ny - y0) * bw + (nx - x0)] = pieces; stack.push(nx, ny);
            }
          }
          overPx += nPx; ownPx += nOwn;
          if (nOwn > rowOwn) { rowOwn = nOwn; rowPiece = pieces; rowPx = nPx; }
        }
        const tooth = (x: number, y: number): boolean => rowPiece > 0 && pieceOf[(y - y0) * bw + (x - x0)] === rowPiece;
        // no bar: what the outline leaves out, and how much of it an upper tooth lights (a tooth standing apart from the row would be counted here)
        const leftOut = { px: overPx - rowPx, own: ownPx - Math.max(0, rowOwn), pieces: Math.max(0, pieces - 1) };
        const cols: { x: number; top: number; end: number; light: number }[] = [];
        let outlinePx = 0, lightSum = 0, paintSum = 0, backSum = 0, litLin = 0, paintLin = 0;
        const linOf = (d: Uint8ClampedArray, x: number, y: number): number => { const i = (y * WW + x) * 4; const f = (c: number): number => { const v = c / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(d[i]!) + 0.7152 * f(d[i + 1]!) + 0.0722 * f(d[i + 2]!); };
        for (let x = x0; x < x1; x++) {
          let top = -1;
          for (let y = y0; y < y1; y++) if (tooth(x, y)) { top = y; break; }
          if (top < 0) continue;
          let end = top; while (end + 1 < y1 && tooth(x, end + 1)) end++;
          let s = 0; for (let y = top; y <= end; y++) { s += lum(lamps, x, y); paintSum += lum(paint, x, y); }
          for (let y = top; y <= end; y++) { litLin += linOf(lamps, x, y); paintLin += linOf(paint, x, y); if (litBack) backSum += lum(litBack, x, y); for (const L of oneLight) { L.sum += lum(L.pic, x, y); L.lin += linOf(L.pic, x, y); } }
          cols.push({ x, top, end, light: s / (end - top + 1) }); outlinePx += end - top + 1; lightSum += s;
        }
        if (!cols.length) return { teethLip: { teeth: 0, lip: 0, ratio: 0, pageRatio: 0, under: "", wide: 0, first: 0, last: 0, top: 0, crease: 0, box: [0, 0, 0, 0], lowerColumns: 0, colourRatio: 0, colourTeeth: 0, colourPx: 0, band: 0, bandBox: [0, 0, 0, 0], bandRatio: 0, bandPageRatio: 0, lipFall: 0, lipFallPage: 0 }, columns: 0, first: 0, last: 0, outlinePx: 0, rowLight: 0, rowPaint: 0, rowMedian: 0, darkOverTops: 0, darkBy: [], darkPaintBy: [], darkLitBy: [], darkUnderBy: [], darkInOutline: 0, darkColumns: 0, darkTallest: 0, darkAboveOutline: 0, slits: [], slitsUnder07: 0, ends: { columns: 0, leftLight: 0, rightLight: 0, middleLight: 0, leftTall: 0, rightTall: 0, middleTall: 0, outerColumns: 0, leftOuterTall: 0, rightOuterTall: 0 }, edge: { levelRun: 0, fromX: 0, y: 0, lowPoints: 0, lows: [], steps: [], ends: [] }, corner: { rowFirst: 0, rowLast: 0, rowPx: 0, leftGap: 0, rightGap: 0, atCuts: [], tenth: { columns: 0, left: 0, right: 0, middle: 0, endLeft: 0, endRight: 0 } }, black: { lit: 0, paintToo: 0, paint: [0, 0, 0], inside: 0, insideBlack: 0, by: [], insideBy: [], insideColour: [0, 0, 0], at: [0, 0, 0, 0] }, fall: { leftOuterLight: 0, leftInnerLight: 0, rightOuterLight: 0, rightInnerLight: 0, leftOuterTall: 0, leftInnerTall: 0, rightOuterTall: 0, rightInnerTall: 0 }, meshesSwapped, shapesSet, eye: eyeSaid, turnDegrees: turnSaid, stray: { px: 0, columns: 0, first: 0, last: 0 }, leftOut };
        // (11) the px the outline takes that no upper tooth lights: the same colour in the outline picture and in the same picture with his upper teeth black
        const stray = { px: 0, columns: 0, first: 0, last: 0 };
        for (const c of cols) {
          let n = 0;
          for (let y = c.top; y <= c.end; y++) {
            const i = (y * WW + c.x) * 4;
            if (Math.abs(mask[i]! - noTeeth[i]!) <= a.stray && Math.abs(mask[i + 1]! - noTeeth[i + 1]!) <= a.stray && Math.abs(mask[i + 2]! - noTeeth[i + 2]!) <= a.stray) n++;
          }
          if (n) { if (!stray.px) stray.first = c.x; stray.last = c.x; stray.px += n; stray.columns++; }
        }
        const sorted = cols.map((c) => c.light).sort((p, q) => p - q);
        const median = (sorted[(sorted.length - 1) >> 1]! + sorted[sorted.length >> 1]!) / 2;
        const first = cols[0]!.x, last = cols[cols.length - 1]!.x;
        const inside = cols.filter((c) => c.x > first + a.ends && c.x < last - a.ends);
        let darkOverTops = 0, darkColumns = 0, darkTallest = 0, darkAboveOutline = 0;
        const darkBy = new Array<number>(8).fill(0), darkPaintBy = new Array<number>(8).fill(0), darkLitBy = new Array<number>(8).fill(0), darkUnderBy = new Array<number>(8).fill(0); let darkInOutline = 0;
        for (const c of cols) {
          let from = c.end + 1;
          for (let y = c.top; y <= c.end; y++) if (lum(lamps, c.x, y) >= a.lit) { from = y; break; }
          let n = 0;
          for (let y = from - 1; y > 0 && lum(lamps, c.x, y) < a.dark; y--) {
            n++;
            // (2), no bar (B3627 (4): "cause by parts before any mend"): which draw stands at each counted px on the parts' picture, whether the px
            // lies inside the outline's own column run, and what the px is with the paint alone
            const i = (y * WW + c.x) * 4, q = (partsPic[i]! > 127 ? 4 : 0) + (partsPic[i + 1]! > 127 ? 2 : 0) + (partsPic[i + 2]! > 127 ? 1 : 0);
            darkBy[q]!++; darkPaintBy[q]! += lum(paint, c.x, y); darkLitBy[q]! += lum(lamps, c.x, y); if (y >= c.top) darkInOutline++;
          }
          // what stands right above the dark run (the first px that is not dark), by the parts' picture
          if (n) { const i = ((from - 1 - n) * WW + c.x) * 4; darkUnderBy[(partsPic[i]! > 127 ? 4 : 0) + (partsPic[i + 1]! > 127 ? 2 : 0) + (partsPic[i + 2]! > 127 ? 1 : 0)]!++; }
          darkOverTops += n; if (n) darkColumns++; darkTallest = Math.max(darkTallest, n);
          for (let y = c.top - 1; y > 0 && lum(lamps, c.x, y) < a.dark; y--) darkAboveOutline++;
        }
        // the end bands (a sixth of the row's columns each) and the middle third: light as a mean over the outline's px, height as a mean over the columns
        const sixth = Math.round(cols.length / 6), third = Math.round(cols.length / 3);
        const band = (from: number, to: number): { light: number; tall: number } => {
          let s = 0, n = 0;
          for (const c of cols.slice(from, to)) for (let y = c.top; y <= c.end; y++) { s += lum(lamps, c.x, y); n++; }
          return { light: s / Math.max(1, n), tall: n / Math.max(1, to - from) };
        };
        const left = band(0, sixth), right = band(cols.length - sixth, cols.length), middle = band(third, cols.length - third);
        // the outermost 8 in 100 of the columns at each end (the readers' "ends" on sheets m130 and m145), height alone
        const outer = Math.max(1, Math.round(cols.length * 0.08));
        const leftOuter = band(0, outer), rightOuter = band(cols.length - outer, cols.length);
        // the lower edge: the longest run of neighbouring columns whose last tooth px stands on one y, and the count of its low points
        // (a column, or a level run of them, with a higher edge at both sides)
        let levelRun = 0, runFromX = 0, runY = 0, lowPoints = 0; const lows: { from: number; to: number; y: number }[] = [];
        for (let i = 0; i < cols.length;) {
          let j = i; while (j + 1 < cols.length && cols[j + 1]!.x === cols[j]!.x + 1 && cols[j + 1]!.end === cols[i]!.end) j++;
          if (j - i + 1 > levelRun) { levelRun = j - i + 1; runFromX = cols[i]!.x; runY = cols[i]!.end; }
          if (i > 0 && j + 1 < cols.length && cols[i - 1]!.end < cols[i]!.end && cols[j + 1]!.end < cols[i]!.end) { lowPoints++; lows.push({ from: cols[i]!.x, to: cols[j]!.x, y: cols[i]!.end }); }
          i = j + 1;
        }
        // every pair of neighbouring columns whose lower edges stand apart (the row picks those of STEP_PX or more inside the row)
        const steps: { x: number; by: number }[] = [];
        for (let i = 1; i < cols.length; i++) if (cols[i]!.x === cols[i - 1]!.x + 1 && cols[i]!.end !== cols[i - 1]!.end) steps.push({ x: cols[i]!.x, by: cols[i]!.end - cols[i - 1]!.end });
        // (7) the corners, on the picture as lit: the row by Lum and green over red round a px of its middle tooth, then the dark outward of each end
        const corner = ((): { rowFirst: number; rowLast: number; rowPx: number; leftGap: number; rightGap: number; atCuts: [number, number, number][]; tenth: { columns: number; left: number; right: number; middle: number; endLeft: number; endRight: number } } => {
          const bw = x1 - x0, bh = y1 - y0;
          const rowLike = (x: number, y: number): boolean => { const i = (y * WW + x) * 4; return lum(lamps, x, y) > a.cornerLum && lamps[i + 1]! > a.cornerGreen * lamps[i]!; };
          const mc = cols[cols.length >> 1]!; const sx = mc.x, sy = (mc.top + mc.end) >> 1;
          const inRow = new Uint8Array(bw * bh);
          if (!rowLike(sx, sy)) return { rowFirst: 0, rowLast: 0, rowPx: 0, leftGap: 0, rightGap: 0, atCuts: [], tenth: { columns: 0, left: 0, right: 0, middle: 0, endLeft: 0, endRight: 0 } };
          const stack: number[] = [sx, sy]; inRow[(sy - y0) * bw + (sx - x0)] = 1; let rowPx = 0, rf = sx, rl = sx;
          while (stack.length) {
            const y = stack.pop()!, x = stack.pop()!; rowPx++; rf = Math.min(rf, x); rl = Math.max(rl, x);
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
              const nx = x + dx, ny = y + dy;
              if (nx < x0 || nx >= x1 || ny < y0 || ny >= y1 || inRow[(ny - y0) * bw + (nx - x0)] || !rowLike(nx, ny)) continue;
              inRow[(ny - y0) * bw + (nx - x0)] = 1; stack.push(nx, ny);
            }
          }
          const gapAt = (xe: number, d: number, dark: number): number => {
            let ya = -1, yb = -1;
            for (let y = y0; y < y1; y++) if (inRow[(y - y0) * bw + (xe - x0)]) { if (ya < 0) ya = y; yb = y; }
            const gaps: number[] = [];
            for (let y = Math.max(y0, ya - 1); y <= Math.min(y1 - 1, yb + 1); y++) {
              let x = xe + d, skip = 0;
              while (x >= x0 && x < x1 && lum(lamps, x, y) >= dark && skip < a.cornerSkip) { x += d; skip++; }
              if (x < x0 || x >= x1 || lum(lamps, x, y) >= dark) { gaps.push(0); continue; }
              while (x >= x0 && x < x1 && lum(lamps, x, y) < dark) x += d;
              gaps.push(Math.abs(x - xe) - 1);
            }
            gaps.sort((p, q) => p - q);
            return gaps.length ? (gaps[(gaps.length - 1) >> 1]! + gaps[gaps.length >> 1]!) / 2 : 0;
          };
          // (9) the taper: the row as lit, column by column (a column's height is its px of the row), a tenth of its columns at each end over the middle tenth
          const tall: number[] = [];
          for (let x = rf; x <= rl; x++) { let n = 0; for (let y = y0; y < y1; y++) n += inRow[(y - y0) * bw + (x - x0)]!; tall.push(n); }
          const tk = Math.max(1, Math.round(tall.length * 0.1)), ta = (tall.length - tk) >> 1;
          const meanOf = (v: number[]): number => v.reduce((p, q) => p + q, 0) / Math.max(1, v.length);
          const tenth = { columns: tk, left: +meanOf(tall.slice(0, tk)).toFixed(1), right: +meanOf(tall.slice(tall.length - tk)).toFixed(1), middle: +meanOf(tall.slice(ta, ta + tk)).toFixed(1), endLeft: tall[0]!, endRight: tall[tall.length - 1]! };
          return { tenth, rowFirst: rf, rowLast: rl, rowPx, leftGap: gapAt(rf, -1, a.dark), rightGap: gapAt(rl, 1, a.dark), atCuts: a.cornerCuts.map((cut: number): [number, number, number] => [cut, gapAt(rf, -1, cut), gapAt(rl, 1, cut)]) };
        })();
        // (8), no bar: the px of the box that stand at exactly 0, 0, 0 as lit, and what the same px are with the paint alone
        const black = ((): { lit: number; paintToo: number; paint: [number, number, number]; inside: number; insideBlack: number; by: number[]; insideBy: number[]; insideColour: [number, number, number]; at: [number, number, number, number] } => {
          let n = 0, too = 0, sr = 0, sg = 0, sb = 0, bx0 = x1, by0 = y1, bx1 = x0, by1 = y0;
          // which draw stands at a px on the parts' picture: 4 for red, 2 for green, 1 for blue (0: none of his head's draws)
          const by = new Array<number>(8).fill(0), insideBy = new Array<number>(8).fill(0);
          const partAt = (i: number): number => (partsPic[i]! > 127 ? 4 : 0) + (partsPic[i + 1]! > 127 ? 2 : 0) + (partsPic[i + 2]! > 127 ? 1 : 0);
          for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
            const i = (y * WW + x) * 4;
            if (lamps[i]! || lamps[i + 1]! || lamps[i + 2]!) continue;
            n++; sr += paint[i]!; sg += paint[i + 1]!; sb += paint[i + 2]!; by[partAt(i)]!++; bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y);
            if (!paint[i]! && !paint[i + 1]! && !paint[i + 2]!) too++;
          }
          const mid = (v: number[]): number => { if (!v.length) return 0; v.sort((p, q) => p - q); return (v[(v.length - 1) >> 1]! + v[v.length >> 1]!) / 2; };
          // the dark inside: the px under the dark cut that hang together (by their sides) with the px straight under the row's middle column
          const bw = x1 - x0, bh = y1 - y0, seen = new Uint8Array(bw * bh); let inside = 0, insideBlack = 0; const rs: number[] = [], gs: number[] = [], bs: number[] = [];
          const mc = cols[cols.length >> 1]!; let sy = mc.end + 1; while (sy < y1 && lum(lamps, mc.x, sy) >= a.dark && sy < mc.end + 8) sy++;
          if (sy < y1 && lum(lamps, mc.x, sy) < a.dark) {
            const stack: number[] = [mc.x, sy]; seen[(sy - y0) * bw + (mc.x - x0)] = 1;
            while (stack.length) {
              const y = stack.pop()!, x = stack.pop()!; inside++;
              const i = (y * WW + x) * 4; if (!lamps[i]! && !lamps[i + 1]! && !lamps[i + 2]!) insideBlack++;
              insideBy[partAt(i)]!++; rs.push(lamps[i]!); gs.push(lamps[i + 1]!); bs.push(lamps[i + 2]!);
              for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
                const nx = x + dx, ny = y + dy;
                if (nx < x0 || nx >= x1 || ny < y0 || ny >= y1 || seen[(ny - y0) * bw + (nx - x0)] || lum(lamps, nx, ny) >= a.dark) continue;
                seen[(ny - y0) * bw + (nx - x0)] = 1; stack.push(nx, ny);
              }
            }
          }
          return { lit: n, paintToo: too, paint: [+(sr / Math.max(1, n)).toFixed(1), +(sg / Math.max(1, n)).toFixed(1), +(sb / Math.max(1, n)).toFixed(1)], inside, insideBlack, by, insideBy, insideColour: [mid(rs), mid(gs), mid(bs)], at: n ? [bx0 - x0, by0 - y0, bx1 - x0, by1 - y0] : [0, 0, 0, 0] };
        })();
        // into the corners: the outermost columns against the same count of columns some px further in (light as a mean of the columns' means, height in px)
        const few = (from: number): { light: number; tall: number } => {
          const cc = cols.slice(from, from + a.fallColumns);
          return { light: cc.reduce((q, c) => q + c.light, 0) / Math.max(1, cc.length), tall: cc.reduce((q, c) => q + (c.end - c.top + 1), 0) / Math.max(1, cc.length) };
        };
        // (12) B3747 (2), the lead: "the upper teeth's mean Lum over the lower lip's mean Lum, on film at the laugh from his face's front, within 0.05 of
        // the copy's read by the same rule". The rule is reader m2's on sheet m245, written out (pipeline/mouth/teethlip.py reads the copy by it):
        //   Lum = 0.299 R + 0.587 G + 0.114 B, the readers' weights (the rows above keep the page's 0.2126, 0.7152, 0.0722);
        //   the upper teeth = the teeth_upper node's outline (the rows' own, B3270 (1)); on the copy, which holds no node, the 4-joined piece of
        //     teeth-coloured px (hue 17 to 45, sat under 0.47, Lum 90 or over) that is his upper row;
        //   the opening = the upper teeth and the dark (Lum under 50) of the picture as lit, 8-joined to them inside the box; its width W;
        //   the lip's top = in each of the opening's 7 middle columns, going down from the opening's lowest px, the row under the first run of
        //     teeth-coloured px that begins within 0.35 W (his lower row as the picture shows it; the same rule on the copy), under the opening's
        //     lowest px where the column holds no such run; the median of the 7. Not the teeth_lower node: MEASURED 8:54 and 8:59 AM, Dec 8, on the
        //     carried heads at the laugh the parts' picture holds no px of that node in those columns (tongue, then px marked skin), though the
        //     picture as lit shows a lower row there; the print "the parts' picture in those 7 columns" stays beside the row as data;
        //   the crease = the darkest row (mean Lum of the 7 columns) in the 0.35 W px under the lip's top; the lip's height = crease less top;
        //   the lip box = the middle fifth of W wide, the middle 0.7 of the lip's height.
        const lumR = (d: Uint8ClampedArray, x: number, y: number): number => { const i = (y * WW + x) * 4; return 0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!; };
        const teethLip = ((): Read["teethLip"] => {
          let tSum = 0, tPage = 0, lPage = 0; const inOp = new Uint8Array(bw * (y1 - y0)); const stack: number[] = [];
          for (const c of cols) for (let y = c.top; y <= c.end; y++) { tSum += lumR(lamps, c.x, y); tPage += lum(lamps, c.x, y); inOp[(y - y0) * bw + (c.x - x0)] = 1; stack.push(c.x, y); }
          while (stack.length) {
            const py = stack.pop()!, px = stack.pop()!;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              const nx = px + dx, ny = py + dy;
              if ((!dx && !dy) || nx < x0 || nx >= x1 || ny < y0 || ny >= y1 || inOp[(ny - y0) * bw + (nx - x0)] || lumR(lamps, nx, ny) >= 50) continue;
              inOp[(ny - y0) * bw + (nx - x0)] = 1; stack.push(nx, ny);
            }
          }
          let oFirst = x1, oLast = x0;
          for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) if (inOp[(y - y0) * bw + (x - x0)]) { if (x < oFirst) oFirst = x; if (x > oLast) oLast = x; break; }
          const wide = oLast - oFirst + 1, mid = (oFirst + oLast) >> 1; const tops: number[] = []; let lowerColumns = 0; const reach = Math.round(0.35 * wide);
          // a teeth-coloured px, reader m2's rule on sheet m245: hue 17 to 45 degrees, sat (max - min) / max under 0.47, Lum 90 or over, read on the picture as lit
          const toothy = (x: number, y: number): boolean => {
            const i = (y * WW + x) * 4, r = lamps[i]!, g = lamps[i + 1]!, b = lamps[i + 2]!, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
            if (mx <= 0) return false;
            const d = Math.max(mx - mn, 1e-9), hue = 60 * (mx === r ? ((((g - b) / d) % 6) + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4);
            return hue >= 17 && hue <= 45 && (mx - mn) / Math.max(mx, 1) < 0.47 && 0.299 * r + 0.587 * g + 0.114 * b >= 90;
          };
          for (let x = mid - 3; x <= mid + 3; x++) {
            let open = y0 - 1;
            for (let y = y1 - 1; y >= y0; y--) if (inOp[(y - y0) * bw + (x - x0)]) { open = y; break; }
            let y = open + 1; const stop = Math.min(y1, open + 1 + reach);
            while (y < stop && !toothy(x, y)) y++;
            if (y < stop) { while (y + 1 < y1 && toothy(x, y + 1)) y++; lowerColumns++; tops.push(y + 1); } else tops.push(open + 1);
          }
          tops.sort((p, q) => p - q); const top = tops[3]!; let crease = top, least = Infinity;
          for (let y = top; y < Math.min(y1, top + reach); y++) { let m = 0; for (let x = mid - 3; x <= mid + 3; x++) m += lumR(lamps, x, y); if (m < least) { least = m; crease = y; } }
          // no bar: what the parts' picture holds in the 7 columns from the lip's top down the crease's reach, by its colour code (4 red, 2 green, 1 blue) with the mean colour of each
          const seen = new Map<number, number[]>();
          for (let x = mid - 3; x <= mid + 3; x++) for (let y = top; y < Math.min(y1, top + reach); y++) {
            const i = (y * WW + x) * 4, q = (partsPic[i]! > 127 ? 4 : 0) + (partsPic[i + 1]! > 127 ? 2 : 0) + (partsPic[i + 2]! > 127 ? 1 : 0);
            const g = seen.get(q) ?? [0, 0, 0, 0]; g[0]!++; g[1]! += partsPic[i]!; g[2]! += partsPic[i + 1]!; g[3]! += partsPic[i + 2]!; seen.set(q, g);
          }
          const under = [...seen.entries()].sort((p, q) => p[0] - q[0]).map(([q, g]) => `code ${q}: ${g[0]} px at ${Math.round(g[1]! / g[0]!)},${Math.round(g[2]! / g[0]!)},${Math.round(g[3]! / g[0]!)}`).join("; ");
          const h = crease - top, bx0 = Math.round(mid - wide / 10), bx1 = Math.round(mid + wide / 10), by0 = Math.round(top + 0.15 * h), by1 = Math.round(top + 0.85 * h);
          let lSum = 0, lPx = 0; for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) { lSum += lumR(lamps, x, y); lPage += lum(lamps, x, y); lPx++; }
          const teeth = tSum / Math.max(1, outlinePx), lip = lSum / Math.max(1, lPx);
          // B4766 (1): the lip's top band, the second rule of pipeline/mouth/teethlip.py: the middle fifth of W wide, round(0.05 W) rows high (1 at
          // the least), from the third row under the lower teeth's last row (the lip's top + 2), whatever the lip's height.
          const ty0 = top + 2, ty1 = Math.min(y1 - 1, ty0 + Math.max(1, Math.round(0.05 * wide)) - 1);
          let bSum = 0, bPage = 0, bPx = 0; for (let y = ty0; y <= ty1; y++) for (let x = bx0; x <= bx1; x++) { bSum += lumR(lamps, x, y); bPage += lum(lamps, x, y); bPx++; }
          const band = bSum / Math.max(1, bPx);
          // no bar, B3809 (2) and B3828 (1), the lead: "the colour rule's number goes into the row's print as data; the row stays the outline". The upper
          // teeth found as pipeline/mouth/teethlip.py finds them on the copy: the largest 4-joined piece of teeth-coloured px that touches no edge of the
          // box and stands under 0.3 of the box's height tall; its mean Lum over the same lip box.
          const cw = x1 - x0, ch = y1 - y0, cl = new Uint8Array(cw * ch); let colourPx = 0, colourSum = 0;
          for (let s0 = 0; s0 < cw * ch; s0++) {
            if (cl[s0] || !toothy(x0 + (s0 % cw), y0 + Math.floor(s0 / cw))) continue;
            let n = 0, sum = 0, lx = cw, hx = -1, ly = ch, hy = -1; const st = [s0]; cl[s0] = 1;
            while (st.length) {
              const j = st.pop()!, jx = j % cw, jy = (j - jx) / cw; n++; sum += lumR(lamps, x0 + jx, y0 + jy);
              if (jx < lx) lx = jx; if (jx > hx) hx = jx; if (jy < ly) ly = jy; if (jy > hy) hy = jy;
              for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
                const kx = jx + dx, ky = jy + dy, k = ky * cw + kx;
                if (kx < 0 || kx >= cw || ky < 0 || ky >= ch || cl[k] || !toothy(x0 + kx, y0 + ky)) continue;
                cl[k] = 1; st.push(k);
              }
            }
            if (lx > 0 && ly > 0 && hx < cw - 1 && hy < ch - 1 && hy - ly + 1 < 0.3 * ch && n > colourPx) { colourPx = n; colourSum = sum; }
          }
          const colourTeeth = colourSum / Math.max(1, colourPx);
          return { teeth: +teeth.toFixed(1), lip: +lip.toFixed(1), ratio: +(teeth / Math.max(1, lip)).toFixed(3), colourRatio: +(colourTeeth / Math.max(1, lip)).toFixed(3), colourTeeth: +colourTeeth.toFixed(1), colourPx, pageRatio: +((tPage / Math.max(1, outlinePx)) / Math.max(1, lPage / Math.max(1, lPx))).toFixed(3), under, wide, first: oFirst, last: oLast, top, crease, box: [bx0, bx1, by0, by1], lowerColumns, band: +band.toFixed(1), bandBox: [bx0, bx1, ty0, ty1], bandRatio: +(teeth / Math.max(1, band)).toFixed(3), bandPageRatio: +((tPage / Math.max(1, outlinePx)) / Math.max(1, bPage / Math.max(1, bPx))).toFixed(3), lipFall: +(band / Math.max(1, lip)).toFixed(3), lipFallPage: +((bPage / Math.max(1, bPx)) / Math.max(1, lPage / Math.max(1, lPx))).toFixed(3) };
        })();
        const lo = few(0), li = few(a.fallPx), ro = few(cols.length - a.fallColumns), ri = few(cols.length - a.fallColumns - a.fallPx);
        return {
          teethLip,
          fall: { leftOuterLight: +lo.light.toFixed(1), leftInnerLight: +li.light.toFixed(1), rightOuterLight: +ro.light.toFixed(1), rightInnerLight: +ri.light.toFixed(1), leftOuterTall: +lo.tall.toFixed(1), leftInnerTall: +li.tall.toFixed(1), rightOuterTall: +ro.tall.toFixed(1), rightInnerTall: +ri.tall.toFixed(1) },
          edge: { levelRun, fromX: runFromX, y: runY, lowPoints, lows, steps, ends: cols.map((c) => c.end) }, corner, black,
          ends: { columns: sixth, leftLight: +left.light.toFixed(1), rightLight: +right.light.toFixed(1), middleLight: +middle.light.toFixed(1), leftTall: +left.tall.toFixed(1), rightTall: +right.tall.toFixed(1), middleTall: +middle.tall.toFixed(1), outerColumns: outer, leftOuterTall: +leftOuter.tall.toFixed(1), rightOuterTall: +rightOuter.tall.toFixed(1) },
          byLight: oneLight.map((L) => ({ name: L.name, type: L.type, intensity: +(+L.intensity).toFixed(4), held: L.held, lum: +(L.sum / outlinePx).toFixed(1), lin: +(L.lin / outlinePx).toFixed(4) })), litLin: +(litLin / outlinePx).toFixed(4), paintLin: +(paintLin / outlinePx).toFixed(4), backLum: litBack ? +(backSum / outlinePx).toFixed(1) : -1,
          columns: cols.length, first, last, outlinePx, rowLight: +(lightSum / outlinePx / 255).toFixed(3), rowPaint: +(paintSum / outlinePx / 255).toFixed(3), rowMedian: +(median / 255).toFixed(3),
          darkOverTops, darkColumns, darkTallest, darkAboveOutline,
          darkBy, darkPaintBy: darkPaintBy.map((v, k) => +(v / Math.max(1, darkBy[k]!)).toFixed(1)), darkLitBy: darkLitBy.map((v, k) => +(v / Math.max(1, darkBy[k]!)).toFixed(1)), darkUnderBy, darkInOutline,
          slits: inside.filter((c) => c.light < a.share * median).map((c) => c.x), slitsUnder07: inside.filter((c) => c.light < 0.7 * median).length, meshesSwapped, shapesSet,
          eye: eyeSaid, turnDegrees: turnSaid, stray, leftOut,
        };
        };
        return readBy();
        /* eslint-enable @typescript-eslint/no-explicit-any */
      }, { front, stray: STRAY_WITHIN, eye: [...SEAT_EYE], aim: [...AIM], fov: FOV, shapes: LAUGH_PEAK, box: { ...BOX }, dark: DARK, lit: LIT, share: SLIT_SHARE, ends: SLIT_ENDS, fallColumns: END_FALL_COLUMNS, fallPx: END_FALL_PX, cornerLum: CORNER_ROW_LUM, cornerGreen: CORNER_ROW_GREEN, cornerSkip: CORNER_SKIP, cornerCuts: [...CORNER_CUTS] });
      const read = await shoot(EYE === "front");
      // (10) the seat's numbers beside, with no bar: on rough in the same run; on film not drawn here (a film run draws for 274 to 359 s of a row's 480 s)
      const seat = EYE === "front" && tier === "rough" ? await shoot(false) : null;
      return { read, seat, head: trial ? `the trial head ${trial}` : "the tree's own head" };
    } finally {
      await ctx.close();
    }
  } finally {
    await browser.close();
    stopSrv();
  }
}

const where = (l: { from: number; to: number; y: number }): string => `x ${l.from - BOX.x0}${l.to > l.from ? ` to ${l.to - BOX.x0}` : ""} at y ${l.y - BOX.y0}`;

/** (8): px counts by the parts' picture, in words (the index is 4 for red, 2 for green, 1 for blue). */
const PART_NAMES = ["none of his head's draws", "hollow", "gums", "lower teeth", "tongue", "another draw of his head", "upper teeth", "skin"];
const partsSaid = (by: number[]): string => by.map((n, i) => (n ? `${PART_NAMES[i]} ${n}` : "")).filter(Boolean).join(", ") || "none";

/** One read as a line: the counts every row of this file stands on. */
function said(r: Read): string {
  const e = r.ends, f = r.fall, of = (p: number, q: number): string => (p / Math.max(1, q)).toFixed(3);
  return `outline ${r.outlinePx} px in ${r.columns} columns; level run ${r.edge.levelRun} px; ends' height ${of(e.leftTall, e.middleTall)} and ${of(e.rightTall, e.middleTall)}; outer 8 in 100 ${of(e.leftOuterTall, e.middleTall)} and ${of(e.rightOuterTall, e.middleTall)}; fall ${of(f.leftOuterLight, f.leftInnerLight)} and ${of(f.rightOuterLight, f.rightInnerLight)}; row's light ${(r.rowLight * 255).toFixed(1)}; dark over the tops ${r.darkOverTops} px in ${r.darkColumns} columns; slits ${r.slits.length} columns; ends' light ${of(e.leftLight, e.middleLight)} and ${of(e.rightLight, e.middleLight)}`;
}

const ratio = (p: number, q: number): number => +(p / Math.max(1, q)).toFixed(3);

/** (6), B3292 (2): the steps and the hanging points inside the row, the outermost 8 in 100 of its columns at each end left out. */
function stepsAndPoints(r: Read): { outer: number; steps: { x: number; by: number }[]; points: { from: number; to: number; y: number }[] } {
  const outer = Math.max(1, Math.round(r.columns * 0.08));
  return {
    outer,
    points: r.edge.lows.filter((l) => l.to - l.from + 1 <= POINT_COLUMNS && l.from >= r.first + outer && l.to <= r.last - outer),
    steps: r.edge.steps.filter((t) => Math.abs(t.by) >= STEP_PX && t.x - 1 >= r.first + outer && t.x <= r.last - outer),
  };
}

/** (7): the dark at the corners and the row's width, as shares of the mouth's width. */
function cornersOf(r: Read): { rowWide: number; mouth: number; left: number; right: number; row: number } {
  const c = r.corner, rowWide = c.rowLast - c.rowFirst + 1, mouth = rowWide + c.leftGap + c.rightGap;
  return { rowWide, mouth, left: ratio(c.leftGap, mouth), right: ratio(c.rightGap, mouth), row: ratio(rowWide, mouth) };
}

/** (10): the seat's number beside a row's own, with no bar. Nothing is printed where the seat was not drawn (film; the run by hand). */
function beside(tier: string, seat: Read | null, text: (s: Read) => string): void {
  if (seat) console.log(`[mouthpage] ${tier} beside, from the seat's eye, no bar: ${text(seat)}`);
}

describe(`the page's own counts on Donnie's upper teeth at his laugh's peak, close ${EYE === "front" ? "from his face's front (the seat's eye turned about the aim onto his head's forward line; the seat's numbers beside where the seat is drawn; B3429 (2), B3495 (2))" : "from the seat's eye (DONNIE_MOUTHPAGE_EYE=seat, a run by hand)"} (1600 x 900 at 26.3 degrees; B3074 (3), B3108)`, () => {
  const reads = new Map<string, Promise<{ read: Read; seat: Read | null; head: string }>>();
  const of = (tier: "rough" | "film"): Promise<{ read: Read; seat: Read | null; head: string }> => {
    if (!reads.has(tier)) reads.set(tier, readTier(tier));
    return reads.get(tier)!;
  };
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: no dark px stands between his lip's edge and the tops of his upper teeth (the copy of F3: ${DARK_OVER_TOPS_BAR}; reader ka7 on sheet m110 counts 199 to 510)`, async () => {
      const { read: r, seat, head } = await of(tier);
      console.log(`[mouthpage] ${tier} eye: ${EYE === "front" ? `his face's front, ${r.eye.join(", ")}: the seat's eye turned ${r.turnDegrees} degrees about the aim onto his head's forward line, his look left on the seat's eye` : `the seat's eye, ${r.eye.join(", ")} (DONNIE_MOUTHPAGE_EYE=seat, a run by hand)`}; the seat's numbers beside: ${seat ? "printed with each row, no bar" : EYE === "front" ? "not drawn in this run (film draws for 274 to 359 s of a row's 480 s; DONNIE_MOUTHPAGE_EYE=seat reads the file from the seat, by hand)" : "these are the seat's"}`);
      console.log(`Donnie ${tier}, the page's still (${head}), laugh's peak, close: upper row ${r.columns} columns, x ${r.first} to ${r.last}, outline ${r.outlinePx} px (${r.meshesSwapped} meshes drawn with paint alone, ${r.shapesSet} shapes set); the dark over the tooth tops ${r.darkOverTops} px in ${r.darkColumns} columns, the tallest run ${r.darkTallest} px (px under lum ${DARK} right above the first px of the tooth at lum ${LIT} or more; bar ${DARK_OVER_TOPS_BAR}); above the outline's own top ${r.darkAboveOutline} px. Beside it, reader ka7 on sheet m110: rough 510, 416, 398; film 275, 199, 212; the copy 0`);
      console.log(`[mouthpage] ${tier} the dark over the tooth tops by parts, no bar (B3627 (4)): of the ${r.darkOverTops} px, by the parts' picture: ${partsSaid(r.darkBy)}; ${r.darkInOutline} of them inside the outline's own column run; as lit and with the paint alone (mean Lum): ${r.darkBy.map((n, k) => (n ? `${PART_NAMES[k]} ${r.darkLitBy[k]} and ${r.darkPaintBy[k]}` : "")).filter(Boolean).join(", ") || "none"}; right above each dark run stands: ${partsSaid(r.darkUnderBy)}`);
      beside(tier, seat, (s) => `the dark over the tooth tops ${s.darkOverTops} px in ${s.darkColumns} of ${s.columns} columns, the tallest run ${s.darkTallest} px`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect(r.shapesSet, "the laugh's shapes were set on his head").toBeGreaterThan(0);
      expect(r.darkOverTops, `dark px over the tooth tops in ${r.darkColumns} of ${r.columns} columns, the tallest run ${r.darkTallest} px`).toBeLessThanOrEqual(DARK_OVER_TOPS_BAR);
    }, 480_000);
    it(tier === "rough"
      ? `${tier}: no column inside his upper row (the ${SLIT_ENDS} at each end left out) is lit under ${SLIT_SHARE} of the row's median on the page's still (B3108 (ii), the page's count of the slits between his teeth)`
      : `${tier}: the reading with no bar (B3108 (ii), until a reader sees slits on film) of the columns inside his upper row (the ${SLIT_ENDS} at each end left out) lit under ${SLIT_SHARE} of the row's median on the page's still`, async () => {
      const { read: r, seat, head } = await of(tier);
      console.log(`Donnie ${tier}, the page's still (${head}), laugh's peak, close: the page's count of the slits: ${r.slits.length} columns of ${r.columns} lit under ${SLIT_SHARE} of the row's median (${runsOf(r.slits.map((x) => x - BOX.x0))}, counted from the box's left edge at x ${BOX.x0}); under 0.7: ${r.slitsUnder07}; the row's light ${r.rowLight} of white as a mean, ${r.rowMedian} as the columns' median${tier === "rough" ? `; bar ${SLIT_COLUMNS_BAR}` : "; no bar"}`);
      beside(tier, seat, (s) => `${s.slits.length} columns of ${s.columns} lit under ${SLIT_SHARE} of the row's median (${runsOf(s.slits.map((x) => x - BOX.x0))})`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      if (tier === "rough") expect(r.slits.length, `columns lit under ${SLIT_SHARE} of the row's median: ${runsOf(r.slits.map((x) => x - BOX.x0))}`).toBeLessThanOrEqual(SLIT_COLUMNS_BAR);
    }, 480_000);
    it(`${tier}: the end bands of his upper row are no lighter against its middle third than the copy's (${END_LIGHT_LEFT_BAR} at the picture's left, ${END_LIGHT_RIGHT_BAR} at its right; reader ka7 on sheet m110; their builder's proposal, the lead's to set)`, async () => {
      const { read: r, seat, head } = await of(tier);
      const e = r.ends;
      const left = +(e.leftLight / Math.max(1, e.middleLight)).toFixed(3), right = +(e.rightLight / Math.max(1, e.middleLight)).toFixed(3);
      console.log(`Donnie ${tier}, the page's still (${head}), laugh's peak, close: the ends of his upper row (${e.columns} columns at each end against the middle third): light, lum of 255, left ${e.leftLight}, right ${e.rightLight}, middle ${e.middleLight}: ${left} and ${right} of the middle (bars ${END_LIGHT_LEFT_BAR} and ${END_LIGHT_RIGHT_BAR}, the copy's 133 and 114 against 158); no bar: the bands' height in px, left ${e.leftTall}, right ${e.rightTall}, middle ${e.middleTall} (the copy's first tooth about 9 px by the same reader)`);
      beside(tier, seat, (s) => `the ends' light ${ratio(s.ends.leftLight, s.ends.middleLight)} and ${ratio(s.ends.rightLight, s.ends.middleLight)} of the middle's`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect({ left: left <= END_LIGHT_LEFT_BAR, right: right <= END_LIGHT_RIGHT_BAR }, `the end bands stand at ${left} (left) and ${right} (right) of the middle's light`).toEqual({ left: true, right: true });
    }, 480_000);
    it(`${tier}: the lower edge of his upper row runs level for no more px than the copy's (${LEVEL_RUN_BAR} px; reader mo2 on sheet m122 counts 37 px in every column of the lot; B3141)`, async () => {
      const { read: r, seat, head } = await of(tier);
      console.log(`[mouthpage] ${tier} outline: the teeth_upper draw in flat white, ${r.outlinePx} px in ${r.columns} columns`);
      console.log(`[mouthpage] ${tier} by the node outline, the rows' own: ${said(r)}`);
      console.log(`[mouthpage] ${tier} inside on ${head}, no bar (B3304 (1)): ${r.black.lit} px of the box stand at exactly 0, 0, 0 as lit; the same px with the paint alone are a mean ${r.black.paint.join(", ")} of 255, ${r.black.paintToo} of them at exactly 0, 0, 0 there too; as a share (B3314 (4)): the dark inside (the px under Lum ${DARK} that hang together with the px straight under the row's middle column) is ${r.black.inside} px, ${r.black.insideBlack} of them at exactly 0, 0, 0: ${(r.black.insideBlack / Math.max(1, r.black.inside)).toFixed(3)}; by the parts' own draws the black px are ${partsSaid(r.black.by)}, and they stand on x ${r.black.at[0]} to ${r.black.at[2]}, y ${r.black.at[1]} to ${r.black.at[3]} of the box (${BOX.x1 - BOX.x0} x ${BOX.y1 - BOX.y0}; the row on x ${r.first - BOX.x0} to ${r.last - BOX.x0}); the whole dark inside is ${partsSaid(r.black.insideBy)}, its median colour as lit ${r.black.insideColour.join(", ")} (readers on the copy's inside: 56, 18, 17)`);
      console.log(`[mouthpage] ${tier} lower edge on ${head}: longest level run ${r.edge.levelRun} px (x ${r.edge.fromX - BOX.x0} to ${r.edge.fromX - BOX.x0 + r.edge.levelRun - 1}, y ${r.edge.y - BOX.y0}), ${r.edge.lowPoints} low points, ${r.columns} columns`);
      console.log(`[mouthpage] ${tier} lower edge by column on ${head}, no bar (B4301 (4): which px make a low point): from x ${r.first - BOX.x0}, the last tooth px's y in each column: ${r.edge.ends.map((y) => y - BOX.y0).join(" ")}`);
      beside(tier, seat, (s) => `the longest level run ${s.edge.levelRun} px; the rows' own: ${said(s)}`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect(r.edge.levelRun, `the lower edge runs level for ${r.edge.levelRun} px from x ${r.edge.fromX - BOX.x0} at y ${r.edge.y - BOX.y0}, with ${r.edge.lowPoints} low points along the row`).toBeLessThanOrEqual(LEVEL_RUN_BAR);
    }, 480_000);
    it(`${tier}: the end bands of his upper row stand no taller against its middle third than the copy's (${END_TALL_LEFT_BAR} at the picture's left, ${END_TALL_RIGHT_BAR} at its right; B3197's addition; their builder's read of the copy, the lead's to set)`, async () => {
      const { read: r, seat, head } = await of(tier);
      const e = r.ends;
      const left = +(e.leftTall / Math.max(1, e.middleTall)).toFixed(3), right = +(e.rightTall / Math.max(1, e.middleTall)).toFixed(3);
      console.log(`[mouthpage] ${tier} ends' height on ${head}: left ${e.leftTall} px, right ${e.rightTall} px, middle ${e.middleTall} px: ${left} and ${right} of the middle (bars ${END_TALL_LEFT_BAR} and ${END_TALL_RIGHT_BAR}), ${e.columns} columns a band; no bar: the outermost ${e.outerColumns} columns (8 in 100 of the row) ${e.leftOuterTall} and ${e.rightOuterTall} px: ${(e.leftOuterTall / Math.max(1, e.middleTall)).toFixed(2)} and ${(e.rightOuterTall / Math.max(1, e.middleTall)).toFixed(2)} of the middle (the lead's aim for the trial 0.45 to 0.55, B3215 (4)(a); the copy by their builder's read 0.39 and 0.64 to 0.65)`);
      beside(tier, seat, (s) => `the ends' height ${ratio(s.ends.leftTall, s.ends.middleTall)} and ${ratio(s.ends.rightTall, s.ends.middleTall)} of the middle's`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect({ left: left <= END_TALL_LEFT_BAR, right: right <= END_TALL_RIGHT_BAR }, `the end bands stand ${left} (left) and ${right} (right) of the middle's height`).toEqual({ left: true, right: true });
    }, 480_000);
    it(`${tier}: over the last ${END_FALL_PX} px into each corner the light of his upper row falls as far as the copy's (the outermost ${END_FALL_COLUMNS} columns over the ${END_FALL_COLUMNS} that stand ${END_FALL_PX} px further in: ${END_FALL_LEFT_BAR} at the picture's left, ${END_FALL_RIGHT_BAR} at its right; B3197's addition; their builder's read of the copy, the lead's to set)`, async () => {
      const { read: r, seat, head } = await of(tier);
      const f = r.fall;
      const left = +(f.leftOuterLight / Math.max(1, f.leftInnerLight)).toFixed(3), right = +(f.rightOuterLight / Math.max(1, f.rightInnerLight)).toFixed(3);
      console.log(`[mouthpage] ${tier} fall into the corners on ${head}: light, lum of 255, left ${f.leftOuterLight} over ${f.leftInnerLight}, right ${f.rightOuterLight} over ${f.rightInnerLight}: ${left} and ${right} (bars ${END_FALL_LEFT_BAR} and ${END_FALL_RIGHT_BAR}); no bar: the outer columns' height over the inner ones' ${(f.leftOuterTall / Math.max(1, f.leftInnerTall)).toFixed(2)} and ${(f.rightOuterTall / Math.max(1, f.rightInnerTall)).toFixed(2)} (${f.leftOuterTall} over ${f.leftInnerTall} px, ${f.rightOuterTall} over ${f.rightInnerTall} px; the copy 0.44 to 0.45 and 0.49 to 0.53)`);
      beside(tier, seat, (s) => `the fall into the corners ${ratio(s.fall.leftOuterLight, s.fall.leftInnerLight)} and ${ratio(s.fall.rightOuterLight, s.fall.rightInnerLight)}`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect({ left: left <= END_FALL_LEFT_BAR, right: right <= END_FALL_RIGHT_BAR }, `the light at the row's outermost columns stands ${left} (left) and ${right} (right) of the light ${END_FALL_PX} px further in`).toEqual({ left: true, right: true });
    }, 480_000);
    // B4766 (1), the lead, Dec 9: the row of B3747 (2) is split in two, (a) and (b) below. Its title as it stood until then is kept here word for
    // word as (b)'s history; none of its numbers is dropped, and its ratio is printed in (a)'s line with no bar (it is (a)'s ratio times (b)'s):
    const TEETH_OVER_LIP_OLD_TITLE = `film: his upper teeth as lit stand over his lower lip as the copy's do: the mean Lum (0.299 R + 0.587 G + 0.114 B, the readers' weights) over the teeth_upper node's outline, over the mean Lum of the lower lip's box (the middle fifth of the opening's width, the middle 0.7 of the lip's height, from under the first run of teeth-coloured px below the opening (hue 17 to 45, sat under 0.47, Lum 90 or over, the 7 middle columns' median) down to the crease; the opening is the outline and the dark of Lum under 50 joined to it; the crease is the darkest row in the 0.35 of the opening's width under the lip's top), within ${TEETH_OVER_LIP_WITHIN} of the copy's ${TEETH_OVER_LIP_COPY} read by the same boxes with the copy's teeth found by their colour (B3747 (2): the bar of a mean Lum of ${ROW_LUM_FLOOR} to ${ROW_LUM_BAR} withdrawn by the lead and restated as readers m2 and mo2 measured it on sheet m245; B3766 (1): by the page's weights 0.2126, 0.7152, 0.0722 the copy reads ${TEETH_OVER_LIP_COPY_PAGE_WEIGHTS}, printed beside as data, no bar; B3788 (4): the carried film head b48f5f03 read ${TEETH_OVER_LIP_BASE} on e0b1b4f52, by the page's weights ${TEETH_OVER_LIP_BASE_PAGE_WEIGHTS}; B3809 (2): the colour rule's number on the head is in the row's print as data)`;
    if (tier === "film") it(`film: his upper teeth as lit stand over the top band of his lower lip as the copy's do: the mean Lum (0.299 R + 0.587 G + 0.114 B, the readers' weights) over the teeth_upper node's outline, over the mean Lum of the lip's top band (the middle fifth of the opening's width, round(0.05 W) rows high, from the third row under the lower teeth's last row: the band readers w1, tz4, mo2 and x1 took on sheets m371 and m372), within ${TEETH_OVER_LIPTOP_WITHIN} of the copy's ${TEETH_OVER_LIPTOP_COPY} read by the same boxes with the copy's teeth found by their colour (pipeline/mouth/teethlip.py's second rule; B4766 (1)(a), the lead; a GUARD row, never seen red: B4788 (3); by the page's weights the copy reads ${TEETH_OVER_LIPTOP_COPY_PAGE_WEIGHTS}, printed beside as data, no bar; the row this one is split from asked ${TEETH_OVER_LIP_COPY} within ${TEETH_OVER_LIP_WITHIN} by the lip's deeper box)`, async () => {
      const { read: r, seat, head } = await of(tier);
      const t = r.teethLip, lit = +(r.rowLight * 255).toFixed(1);
      console.log(`[mouthpage] film teeth over lip on ${head}: the upper teeth a mean Lum of ${t.teeth} over ${r.outlinePx} px, the lower lip ${t.lip} in the box x ${t.box[0]! - BOX.x0} to ${t.box[1]! - BOX.x0}, y ${t.box[2]! - BOX.y0} to ${t.box[3]! - BOX.y0} (the opening x ${t.first - BOX.x0} to ${t.last - BOX.x0}, ${t.wide} px wide; the lip's top at y ${t.top - BOX.y0}, under a run of teeth-coloured px in ${t.lowerColumns} of the 7 middle columns; the crease at y ${t.crease - BOX.y0}; the parts' picture in those 7 columns from the lip's top down the crease's reach: ${t.under}): ${t.ratio} against the copy's ${TEETH_OVER_LIP_COPY} within ${TEETH_OVER_LIP_WITHIN}; no bar: by the page's weights ${t.pageRatio} against the copy's ${TEETH_OVER_LIP_COPY_PAGE_WEIGHTS}; no bar, by the colour rule the copy's teeth are found by (the largest 4-joined piece of teeth-coloured px that touches no edge of the box and stands under 0.3 of its height), the upper teeth a mean Lum of ${t.colourTeeth} over ${t.colourPx} px: ${t.colourRatio} against the copy's ${TEETH_OVER_LIP_COPY}; the base's number when the row was written ${TEETH_OVER_LIP_BASE} (b48f5f03 on e0b1b4f52); the withdrawn row's number, a mean Lum of ${lit} by the page's weights (the withdrawn bars ${ROW_LUM_FLOOR} to ${ROW_LUM_BAR}); B4766 (1): the old row's ${t.ratio} against ${TEETH_OVER_LIP_COPY} carries no bar from Dec 9, it is the product of the two rows that stand in its place; the lip's top band x ${t.bandBox[0]! - BOX.x0} to ${t.bandBox[1]! - BOX.x0}, y ${t.bandBox[2]! - BOX.y0} to ${t.bandBox[3]! - BOX.y0} at a mean Lum of ${t.band}: the upper teeth over it ${t.bandRatio} against the copy's ${TEETH_OVER_LIPTOP_COPY} within ${TEETH_OVER_LIPTOP_WITHIN} (no bar: by the page's weights ${t.bandPageRatio} against ${TEETH_OVER_LIPTOP_COPY_PAGE_WEIGHTS}); the lip's own fall, the band over the box, ${t.lipFall} against the copy's ${LIP_FALL_COPY} within ${LIP_FALL_WITHIN} (no bar: by the page's weights ${t.lipFallPage} against ${LIP_FALL_COPY_PAGE_WEIGHTS})`);
      beside(tier, seat, (s) => `the upper teeth over the lower lip ${s.teethLip.ratio} (${s.teethLip.teeth} over ${s.teethLip.lip}; by the page's weights ${s.teethLip.pageRatio}); over the lip's top band ${s.teethLip.bandRatio} (the band ${s.teethLip.band}); the lip's own fall ${s.teethLip.lipFall}`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect(t.crease - t.top, "the lower lip is at least 6 px tall from its top to its crease").toBeGreaterThanOrEqual(6);
      expect(Math.abs(t.bandRatio - TEETH_OVER_LIPTOP_COPY), `the upper teeth stand at ${t.teeth} and the lip's top band at ${t.band}: ${t.bandRatio} against the copy's ${TEETH_OVER_LIPTOP_COPY}`).toBeLessThanOrEqual(TEETH_OVER_LIPTOP_WITHIN + 1e-9);
    }, 480_000);
    if (tier === "film") it(`film: his lower lip's light falls from its top band to its box as the copy's does: the mean Lum (the readers' weights) of the lip's top band over the mean Lum of the lip's box (the middle fifth of the opening's width, the middle 0.7 of the lip's height from its top to its crease: the box of the row this one is split from), within ${LIP_FALL_WITHIN} of the copy's ${LIP_FALL_COPY} (B4766 (1)(b), the lead: the lip is the head's skin and the head's light, not the mouth's; named to Donnie's head; by the page's weights the copy reads ${LIP_FALL_COPY_PAGE_WEIGHTS}, no bar; the history of this row is TEETH_OVER_LIP_OLD_TITLE above)`, async () => {
      const { read: r, head } = await of(tier);
      const t = r.teethLip;
      console.log(`[mouthpage] film lip's fall on ${head}: the top band x ${t.bandBox[0]! - BOX.x0} to ${t.bandBox[1]! - BOX.x0}, y ${t.bandBox[2]! - BOX.y0} to ${t.bandBox[3]! - BOX.y0} at a mean Lum of ${t.band} over the box x ${t.box[0]! - BOX.x0} to ${t.box[1]! - BOX.x0}, y ${t.box[2]! - BOX.y0} to ${t.box[3]! - BOX.y0} at ${t.lip}: ${t.lipFall} against the copy's ${LIP_FALL_COPY} within ${LIP_FALL_WITHIN} (159.4 over 135.1 on the copy); no bar: by the page's weights ${t.lipFallPage} against ${LIP_FALL_COPY_PAGE_WEIGHTS}; the old row's history: ${TEETH_OVER_LIP_OLD_TITLE.length} letters of its title kept in this file`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect(t.crease - t.top, "the lower lip is at least 6 px tall from its top to its crease").toBeGreaterThanOrEqual(6);
      expect(Math.abs(t.lipFall - LIP_FALL_COPY), `the lip's top band stands at ${t.band} and its box at ${t.lip}: ${t.lipFall} against the copy's ${LIP_FALL_COPY}`).toBeLessThanOrEqual(LIP_FALL_WITHIN + 1e-9);
    }, 480_000);
    else
    it(`${tier}: his upper row as lit stands at the copy's light, no lighter and not far darker (a mean Lum of ${ROW_LUM_FLOOR} to ${ROW_LUM_BAR} over the row's outline; readers ka7 and tz4 on sheets m140 and m145; B3215 (4)(b), B3270 (2))`, async () => {
      const { read: r, seat, head } = await of(tier);
      const lit = +(r.rowLight * 255).toFixed(1), paint = +(r.rowPaint * 255).toFixed(1);
      console.log(`[mouthpage] ${tier} row's light on ${head}: as lit a mean Lum of ${lit} over ${r.outlinePx} px (bars ${ROW_LUM_FLOOR} to ${ROW_LUM_BAR}); no bar: the same px with the paint alone ${paint}, the lit over the paint ${(lit / Math.max(1, paint)).toFixed(2)}`);
      beside(tier, seat, (s) => `the row's light as lit a mean Lum of ${(s.rowLight * 255).toFixed(1)} over ${s.outlinePx} px`);
      console.log(`[mouthlights] ${tier} on ${head}: the row as lit ${lit} (bars ${ROW_LUM_FLOOR} to ${ROW_LUM_BAR}), the paint alone ${paint}, over ${r.outlinePx} px; as lit again after the lights were put back ${r.backLum}; as light before the screen's curve (0 to 1): lit ${r.litLin}, paint ${r.paintLin}`);
      for (const L of r.byLight ?? []) console.log(`[mouthlights] ${tier} ONE LIGHT ${L.name} (${L.type}, strength ${L.intensity}, held ${L.held}): the row's mean Lum ${L.lum}; before the screen's curve ${L.lin}, ${(L.lin / Math.max(1e-9, r.litLin ?? 1)).toFixed(3)} of the lit row's`);
      console.log(`[mouthlights] ${tier} the one-light pictures' sum before the screen's curve ${(r.byLight ?? []).reduce((q, L) => q + L.lin, 0).toFixed(4)} against the lit row's ${r.litLin}`);
      console.log(`[mouthpage] ${tier} teeth over lip on ${head}, no bar on this tier (the row of B3747 (2) is film's): ${r.teethLip.ratio} (teeth ${r.teethLip.teeth}, lip ${r.teethLip.lip}; the lip's top at y ${r.teethLip.top - BOX.y0}, under a run of teeth-coloured px in ${r.teethLip.lowerColumns} of the 7 middle columns; the crease at y ${r.teethLip.crease - BOX.y0}; the parts' picture in those columns from the lip's top down the crease's reach: ${r.teethLip.under})`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect({ lit, notLighter: lit <= ROW_LUM_BAR, notFarDarker: lit >= ROW_LUM_FLOOR }, `the upper row as lit stands at a mean Lum of ${lit} (its paint alone ${paint})`).toEqual({ lit, notLighter: true, notFarDarker: true });
    }, 480_000);
    it(`${tier}: the outermost 8 in 100 of his upper row's columns at each end stand within ${OUTER_TALL_WITHIN} of the copy's height against its middle third (${OUTER_TALL_LEFT_COPY} at the picture's left, ${OUTER_TALL_RIGHT_COPY} at its right; B3270 (3)(a))`, async () => {
      const { read: r, seat, head } = await of(tier);
      const e = r.ends;
      const left = +(e.leftOuterTall / Math.max(1, e.middleTall)).toFixed(3), right = +(e.rightOuterTall / Math.max(1, e.middleTall)).toFixed(3);
      console.log(`[mouthpage] ${tier} outer 8 in 100 on ${head}: the outermost ${e.outerColumns} columns ${e.leftOuterTall} and ${e.rightOuterTall} px against the middle's ${e.middleTall} px: ${left} and ${right} (the copy ${OUTER_TALL_LEFT_COPY} and ${OUTER_TALL_RIGHT_COPY}, within ${OUTER_TALL_WITHIN})`);
      beside(tier, seat, (s) => `the outer 8 in 100 ${ratio(s.ends.leftOuterTall, s.ends.middleTall)} and ${ratio(s.ends.rightOuterTall, s.ends.middleTall)} of the middle's height`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect({ left: Math.abs(left - OUTER_TALL_LEFT_COPY) <= OUTER_TALL_WITHIN, right: Math.abs(right - OUTER_TALL_RIGHT_COPY) <= OUTER_TALL_WITHIN }, `the outermost 8 in 100 stand ${left} (left) and ${right} (right) of the middle's height`).toEqual({ left: true, right: true });
    }, 480_000);
    it(`${tier}: the lower edge of his upper row has ${LOW_POINTS_FLOOR} to ${LOW_POINTS_CEILING} low points, a tooth's tip between two notches each (the copy 7 by this rule, 6 by reader mo2's; B3270 (5), B3292 (1))`, async () => {
      const { read: r, seat, head } = await of(tier);
      const lows = r.edge.lows;
      console.log(`[mouthpage] ${tier} notches on ${head}: ${lows.length} low points along the lower edge (${lows.map(where).join("; ")}; the row stands on x ${r.first - BOX.x0} to ${r.last - BOX.x0}; bars ${LOW_POINTS_FLOOR} to ${LOW_POINTS_CEILING})`);
      beside(tier, seat, (s) => `${s.edge.lows.length} low points (${s.edge.lows.map(where).join("; ")}; the row stands on x ${s.first - BOX.x0} to ${s.last - BOX.x0})`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect({ lowPoints: lows.length, enough: lows.length >= LOW_POINTS_FLOOR, notTooMany: lows.length <= LOW_POINTS_CEILING }, `the lower edge has ${lows.length} low points: ${lows.map(where).join("; ")}`).toEqual({ lowPoints: lows.length, enough: true, notTooMany: true });
    }, 480_000);
    it(`${tier}: inside his upper row (the outermost 8 in 100 of its columns at each end left out) its lower edge has no step of ${STEP_PX} px or more and no low point of ${POINT_COLUMNS} columns or fewer, a tip hanging as a point (the copy: 0 and 0; B3292 (2))`, async () => {
      const { read: r, seat, head } = await of(tier);
      const { outer, points, steps } = stepsAndPoints(r);
      const stepsSaid = steps.map((t) => `x ${t.x - 1 - BOX.x0} to ${t.x - BOX.x0} by ${t.by} px`).join("; ");
      console.log(`[mouthpage] ${tier} steps and points on ${head}: inside the row (the outermost ${outer} columns at each end left out) ${steps.length} steps of ${STEP_PX} px or more${steps.length ? ` (${stepsSaid}; a plus is a step down the picture)` : ""}; ${points.length} low points of ${POINT_COLUMNS} columns or fewer${points.length ? ` (${points.map(where).join("; ")})` : ""}; the copy 0 and 0; no bar: the largest step of the whole edge ${r.edge.steps.reduce((q, t) => Math.max(q, Math.abs(t.by)), 0)} px`);
      beside(tier, seat, (s) => { const q = stepsAndPoints(s); return `${q.steps.length} steps of ${STEP_PX} px or more, ${q.points.length} low points of ${POINT_COLUMNS} columns or fewer${q.points.length ? ` (${q.points.map(where).join("; ")})` : ""}`; });
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect({ steps: steps.length, points: points.length }, `steps: ${stepsSaid || "none"}; points: ${points.map(where).join("; ") || "none"}`).toEqual({ steps: 0, points: 0 });
    }, 480_000);
    it(`${tier}: his upper row as lit thins toward its ends as the copy's does: the mean height of a tenth of its columns at each end over the middle tenth stands within ${TAPER_WITHIN} of the copy's ${TAPER_LEFT_COPY} at the picture's left and ${TAPER_RIGHT_COPY} at its right (B3304, B3314 (5); the within is their builder's proposal, the lead's to set)`, async () => {
      const { read: r, seat, head } = await of(tier);
      const t = r.corner.tenth;
      const left = +(t.left / Math.max(1, t.middle)).toFixed(3), right = +(t.right / Math.max(1, t.middle)).toFixed(3);
      console.log(`[mouthpage] ${tier} taper on ${head}: the row as lit on x ${r.corner.rowFirst - BOX.x0} to ${r.corner.rowLast - BOX.x0}, a tenth ${t.columns} columns: left ${t.left} px, right ${t.right} px, middle ${t.middle} px: ${left} and ${right} (the copy 7.4 and 11.7 px over 16.8 px: ${TAPER_LEFT_COPY} and ${TAPER_RIGHT_COPY}, within ${TAPER_WITHIN}); no bar: the end columns ${t.endLeft} and ${t.endRight} px (the copy 2 and 8 px)`);
      beside(tier, seat, (s) => `the taper ${ratio(s.corner.tenth.left, s.corner.tenth.middle)} and ${ratio(s.corner.tenth.right, s.corner.tenth.middle)}, the row as lit on x ${s.corner.rowFirst - BOX.x0} to ${s.corner.rowLast - BOX.x0}`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect(r.corner.rowPx, "the row as lit is found round its middle tooth").toBeGreaterThan(200);
      expect({ left: Math.abs(left - TAPER_LEFT_COPY) <= TAPER_WITHIN, right: Math.abs(right - TAPER_RIGHT_COPY) <= TAPER_WITHIN }, `the end tenths stand ${left} (left) and ${right} (right) of the middle tenth's height`).toEqual({ left: true, right: true });
    }, 480_000);
    it(`${tier}: the dark between each end of his upper row and his mouth's corner, as a share of the mouth's width, stands within ${CORNER_WITHIN} of the copy's ${CORNER_LEFT_BAR} at the picture's left and ${CORNER_RIGHT_BAR} at its right, and his row's width within ${CORNER_WITHIN} of the copy's ${CORNER_ROW_SHARE_COPY} of the mouth's (B3270 (3)(b), B3292 (3), B3314 (1) and (2))`, async () => {
      const { read: r, seat, head } = await of(tier);
      const c = r.corner, { rowWide, mouth, left, right, row } = cornersOf(r);
      const cuts = c.atCuts.map(([cut, l, g]) => `${l} and ${g} px at ${cut}`).join(", ");
      console.log(`[mouthpage] ${tier} corners on ${head}: the row as lit (Lum over ${CORNER_ROW_LUM}, green over ${CORNER_ROW_GREEN} of red, ${c.rowPx} px) stands on x ${c.rowFirst - BOX.x0} to ${c.rowLast - BOX.x0}, ${rowWide} px (the node's outline on x ${r.first - BOX.x0} to ${r.last - BOX.x0}); the dark (Lum under ${DARK}) outward of its ends ${c.leftGap} and ${c.rightGap} px of a mouth of ${mouth} px: ${left} and ${right} (bars ${CORNER_LEFT_BAR} and ${CORNER_RIGHT_BAR}, each within ${CORNER_WITHIN}; the copy 15.5 and 27 px of 160.5); the row ${row} of the mouth (the copy 118 of 160.5 px: ${CORNER_ROW_SHARE_COPY}, within ${CORNER_WITHIN}); no bar: the gaps by the dark cut, left and right: ${cuts}; the copy ${CORNER_COPY_GAPS}`);
      beside(tier, seat, (s) => { const q = cornersOf(s); return `the dark at the corners ${q.left} and ${q.right} of a mouth of ${q.mouth} px, the row ${q.row} of it`; });
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect(c.rowPx, "the row as lit is found round its middle tooth").toBeGreaterThan(200);
      expect({ left: Math.abs(left - CORNER_LEFT_BAR) <= CORNER_WITHIN, right: Math.abs(right - CORNER_RIGHT_BAR) <= CORNER_WITHIN, row: Math.abs(row - CORNER_ROW_SHARE_COPY) <= CORNER_WITHIN }, `the dark at the corners stands ${left} (left) and ${right} (right) of the mouth's width, the row ${row} of it`).toEqual({ left: true, right: true, row: true });
    }, 480_000);
    it(`${tier}: no px the outline of his upper row takes stands outside his head's draws (a px the same in the outline picture and in that picture with his upper teeth black as well is lit by no tooth; B3495 (3))`, async () => {
      const { read: r, seat, head } = await of(tier);
      console.log(`[mouthpage] ${tier} outline's px outside his head on ${head}: ${r.stray.px} px in ${r.stray.columns} columns${r.stray.px ? ` (x ${r.stray.first - BOX.x0} to ${r.stray.last - BOX.x0})` : ""}, of an outline of ${r.outlinePx} px in ${r.columns} columns on x ${r.first - BOX.x0} to ${r.last - BOX.x0} (bar ${STRAY_BAR}; each channel within ${STRAY_WITHIN} between the outline picture and the same picture with his upper teeth black); no bar: the outline leaves out ${r.leftOut.px} px over the cut in ${r.leftOut.pieces} other pieces of the box, ${r.leftOut.own} of them lit by an upper tooth`);
      beside(tier, seat, (s) => `the outline's px outside his head ${s.stray.px} px in ${s.stray.columns} columns, of ${s.outlinePx} px in ${s.columns} columns on x ${s.first - BOX.x0} to ${s.last - BOX.x0}; left out ${s.leftOut.px} px in ${s.leftOut.pieces} pieces, ${s.leftOut.own} of them lit by an upper tooth`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect(r.stray.px, `px of the outline outside his head's draws, in ${r.stray.columns} columns${r.stray.px ? `, x ${r.stray.first - BOX.x0} to ${r.stray.last - BOX.x0}` : ""}`).toBeLessThanOrEqual(STRAY_BAR);
    }, 480_000);
  }
});

// (13) THE HOLD (B4443, lead, Dec 8, 2026, 7:35 PM MT: "The faces' owner set Donnie's hold (jawOpen 0.60, the upper lip's lift 0.22
//     on both sides) ... So from now your rows are read at the hold as well as at the peak. ... then the mend as a TRIAL with its
//     row red first."). A page of its own (the peak's rows draw for most of their 480 s), from the seat's eye, the face Donnie's
//     second draws the hold with (his job line k60F: jawOpen 0.6, mouthUpperUp 0.22 both sides, mouthSmile 0.75, cheekSquint 0.5,
//     mouthLowerDown 0.4, the brows as at the peak). Two pictures: as lit, and the parts' picture of (8).
//     THE CORNERS as his corner_pit.py finds them (pipeline/heads/donnie/tripo/second_builder, branch agent/head-donnie-second): of
//     the head draw's points, the skin's (_PART 0) that share their rest place with a point of the mouth's piece are the loop where
//     the lips' skin ends; its point of greatest rest x is the picture's right corner, of least x the left one; each put where the
//     still stands it (the shapes at the weights set, the draw's place in the room, the eye, the aim and the angle handed to
//     setCamera). THE BOX at the right corner, from its px rounded (cx, cy): x from cx - 6 to cx + 3, y from cy - 1 to cy + 4 (60 px);
//     at the left corner the same box mirrored (x from cx - 3 to cx + 6). THE PIT ROW: px of a box under Lum 40 (0.2126 R + 0.7152 G
//     + 0.0722 B) that the parts' picture gives to the mouth's piece (hollow, gums, tongue or a tooth). Bar 0, as his row's.
//     THE LINE ABOVE THE TOOTH TOPS as his line_above_the_tooth_tops.py reads it: in each column of the mouth's box (20 px beside
//     each corner, 25 px over the higher corner to 75 px under it) the tooth's top is the first px of the first run of 6 px at Lum
//     90 or more with green over red 0.70 or more that has a lip's px above it in the box (Lum 60 or more, green over red under
//     0.70); the line's px are those of the 4 px right above the top under Lum 40. THE LINE ROW: the line's px that the parts'
//     picture gives to the mouth's piece. Bar 0 (the copy's line: 0 px). The line's px on his skin are printed with no bar.
const LAUGH_HOLD: Record<string, number> = { jawOpen: 0.6, mouthSmileLeft: 0.75, mouthSmileRight: 0.75, cheekSquintLeft: 0.5, cheekSquintRight: 0.5, mouthLowerDownLeft: 0.4, mouthLowerDownRight: 0.4, mouthUpperUpLeft: 0.22, mouthUpperUpRight: 0.22, browOuterUpLeft: 0.34, browOuterUpRight: 0.38, browInnerUp: 0.36 };
const HOLD_DARK = 40;
const HOLD_PIT_BAR = 0;
const HOLD_LINE_BAR = 0;
/** The parts' picture's index (4 for red, 2 for green, 1 for blue) is the mouth's piece at these: hollow, gums, lower teeth, tongue, upper teeth. */
const PIECE_INDEX = [1, 2, 3, 4, 6];

interface Pit { side: string; point: number; at: [number, number]; box: [number, number, number, number]; by: number[]; darkBy: number[]; darkPiece: number; leastLum: number; lumOfDarkPiece: number }
interface Hold { loopPoints: number; shapesSet: number; pits: Pit[]; line: { box: [number, number, number, number]; columns: number; columnsWithALine: number; px: number; by: number[] } }

async function readHold(tier: "rough" | "film"): Promise<{ hold: Hold; head: string }> {
  const port: number = await freePort();
  const srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], { cwd: ROOT, stdio: "ignore", detached: true });
  const stopSrv = () => { try { if (srv.pid) process.kill(-srv.pid); } catch { /* gone */ } };
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  try {
    for (let i = 0; i < 60; i++) {
      try { await fetch(`http://127.0.0.1:${port}/`); break; } catch { await new Promise((r) => setTimeout(r, 300)); }
    }
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    try {
      await page.route("**/src/world/lights.ts*", async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (opts: unknown) => Promise<void> }) => {
        const resp = await route.fetch();
        const body = (await resp.text()).replaceAll(
          "while (rootObj.parent) rootObj = rootObj.parent;",
          "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
        );
        return route.fulfill({ response: resp, body });
      });
      const trial = tier === "rough" ? process.env.DONNIE_MOUTHPAGE_ROUGH : process.env.DONNIE_MOUTHPAGE_FILM;
      if (trial) {
        const buf = fs.readFileSync(trial);
        await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route: { fulfill: (opts: unknown) => Promise<void> }) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body: buf }));
      }
      await page.goto(`http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}`, { waitUntil: "domcontentloaded", timeout: 120_000 });
      await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), { timeout: 240_000 });
      await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
      const hold = await page.evaluate(async (a: { eye: number[]; aim: number[]; fov: number; shapes: Record<string, number>; dark: number; W: number; H: number }): Promise<Hold> => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const win = window as any;
        const api = win.vrPoker;
        const w = api.state();
        w.tick = 1260; w.talk.speaking.length = 0;
        const m = w.men.Donnie;
        m.lineId = m.lastLineId = null; m.lineSince = m.lineUntil = 0; m.action = "idle"; m.actionSince = m.actionUntil = 0; m.temper = 0; m.tells = [];
        m.lookPoint = m.lookFromPoint = m.lookFromEyes = m.lookFromShoulders = m.lookFromStand = a.eye; m.lookSince = 1080;
        api.setCamera(a.eye, a.aim, a.fov);
        api.still("eyes");
        const T = win.__THREE_REF, root = win.__WORLD_ROOT;
        if (!root || !T) throw new Error("the page gave no hook to its scene");
        const mount = root.getObjectByName("donnie_head_mount");
        if (!mount) throw new Error("no donnie_head_mount");
        const meshes: any[] = [];
        mount.traverse((o: any) => { if (o.isMesh && o.morphTargetDictionary) meshes.push(o); });
        const kept = meshes.map((o) => o.morphTargetInfluences.slice());
        let shapesSet = 0;
        for (const o of meshes) for (const [k, i] of Object.entries(o.morphTargetDictionary as Record<string, number>)) {
          if (k in a.shapes) { o.morphTargetInfluences[i] = a.shapes[k]; shapesSet++; } else if (!k.startsWith("eye")) o.morphTargetInfluences[i] = 0;
        }
        const real = meshes.map((o) => o.morphTargetInfluences);
        meshes.forEach((o) => { o.morphTargetInfluences = new Proxy(o.morphTargetInfluences, { set: () => true }); });
        const pixels = async (url: string): Promise<Uint8ClampedArray> => {
          const img = new Image();
          await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("the still did not load")); img.src = url; });
          const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
          const g = c.getContext("2d")!; g.drawImage(img, 0, 0);
          if (img.width !== a.W || img.height !== a.H) throw new Error(`the still is ${img.width} x ${img.height}`);
          return g.getImageData(0, 0, c.width, c.height).data;
        };
        let lit: Uint8ClampedArray, parts: Uint8ClampedArray;
        let corners: { point: number; x: number; y: number }[] = []; let loopPoints = 0;
        const swapped: [any, any][] = [];
        try {
          lit = await pixels(api.still("eyes"));
          // the corners: the loop's two end points where this still stands them
          const hd = mount.getObjectByName("head");
          if (!hd || !hd.geometry?.attributes?._part) throw new Error("no head draw with _PART under donnie_head_mount");
          hd.updateWorldMatrix(true, false);
          const pos = hd.geometry.attributes.position, prt = hd.geometry.attributes._part, mp: any[] = hd.geometry.morphAttributes?.position ?? [], rel = !!hd.geometry.morphTargetsRelative;
          const infl: number[] = real[meshes.indexOf(hd)] ?? [];
          const key = (i: number): string => `${Math.round(pos.getX(i) * 1e5)},${Math.round(pos.getY(i) * 1e5)},${Math.round(pos.getZ(i) * 1e5)}`;
          const pieceAt = new Set<string>();
          for (let i = 0; i < pos.count; i++) if (Math.round(prt.getX(i)) > 0) pieceAt.add(key(i));
          let ia = -1, ib = -1;
          for (let i = 0; i < pos.count; i++) {
            if (Math.round(prt.getX(i)) !== 0 || !pieceAt.has(key(i))) continue;
            loopPoints++;
            if (ia < 0 || pos.getX(i) < pos.getX(ia)) ia = i;
            if (ib < 0 || pos.getX(i) > pos.getX(ib)) ib = i;
          }
          if (loopPoints < 8) throw new Error(`the loop where the lips' skin ends holds ${loopPoints} points`);
          const sub = (p: number[], q: number[]): number[] => [p[0]! - q[0]!, p[1]! - q[1]!, p[2]! - q[2]!];
          const dot = (p: number[], q: number[]): number => p[0]! * q[0]! + p[1]! * q[1]! + p[2]! * q[2]!;
          const cross = (p: number[], q: number[]): number[] => [p[1]! * q[2]! - p[2]! * q[1]!, p[2]! * q[0]! - p[0]! * q[2]!, p[0]! * q[1]! - p[1]! * q[0]!];
          const unit = (p: number[]): number[] => { const l = Math.hypot(p[0]!, p[1]!, p[2]!); return [p[0]! / l, p[1]! / l, p[2]! / l]; };
          const f = unit(sub(a.aim, a.eye)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), t = Math.tan((a.fov * Math.PI) / 360);
          const put = (i: number): { point: number; x: number; y: number } => {
            let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
            for (let k = 0; k < mp.length; k++) {
              const wk = infl[k] ?? 0; if (!wk) continue;
              const q = mp[k];
              x += wk * (rel ? q.getX(i) : q.getX(i) - pos.getX(i)); y += wk * (rel ? q.getY(i) : q.getY(i) - pos.getY(i)); z += wk * (rel ? q.getZ(i) : q.getZ(i) - pos.getZ(i));
            }
            const v = new T.Vector3(x, y, z).applyMatrix4(hd.matrixWorld);
            const d = sub([v.x, v.y, v.z], a.eye), zz = dot(d, f);
            return { point: i, x: ((dot(d, r) / zz / (t * a.W / a.H) + 1) / 2) * a.W, y: ((1 - dot(d, u) / zz / t) / 2) * a.H };
          };
          corners = [put(ib), put(ia)];
          // the parts' picture, as (8) draws it
          mount.traverse((o: any) => { if (o.isMesh && o.material) swapped.push([o, o.material]); });
          const dressed: [any, any][] = [];
          for (const [o, was] of swapped) {
            const marks = o.name === "head" ? o.geometry.attributes._part : undefined;
            const up = o.name === "teeth_upper" || o.parent?.name === "teeth_upper", low = o.name === "teeth_lower" || o.parent?.name === "teeth_lower";
            if (marks) {
              const col = new Float32Array(marks.count * 3);
              for (let i = 0; i < marks.count; i++) { const q = Math.round(marks.getX(i)); col.set(q === 0 ? [1, 1, 1] : q === 3 ? [1, 0, 0] : q === 4 ? [0, 1, 0] : q === 5 ? [0, 0, 1] : q === 1 ? [1, 1, 0] : [0, 1, 1], i * 3); }
              dressed.push([o, o.geometry.attributes.color]);
              o.geometry.setAttribute("color", new T.BufferAttribute(col, 3));
            }
            const flat = (mat: any): any => new T.MeshBasicMaterial({ color: marks ? 0xffffff : up ? 0xffff00 : low ? 0x00ffff : 0xff00ff, vertexColors: !!marks, side: mat.side, toneMapped: false });
            o.material = Array.isArray(was) ? was.map(flat) : flat(was);
          }
          try { parts = await pixels(api.still("eyes")); } finally { for (const [o, c] of dressed) { if (c) o.geometry.setAttribute("color", c); else o.geometry.deleteAttribute("color"); } }
        } finally {
          for (const [o, mat] of swapped) o.material = mat;
          meshes.forEach((o, i) => { o.morphTargetInfluences = real[i]; for (let k = 0; k < kept[i]!.length; k++) o.morphTargetInfluences[k] = kept[i]![k]; });
        }
        const lum = (x: number, y: number): number => { const i = (y * a.W + x) * 4; return 0.2126 * lit[i]! + 0.7152 * lit[i + 1]! + 0.0722 * lit[i + 2]!; };
        const partAt = (x: number, y: number): number => { const i = (y * a.W + x) * 4; return (parts[i]! > 127 ? 4 : 0) + (parts[i + 1]! > 127 ? 2 : 0) + (parts[i + 2]! > 127 ? 1 : 0); };
        const piece = (k: number): boolean => k === 1 || k === 2 || k === 3 || k === 4 || k === 6;
        const pits: Pit[] = corners.map((c, n) => {
          const cx = Math.round(c.x), cy = Math.round(c.y), x0 = cx + (n === 0 ? -6 : -3), x1 = cx + (n === 0 ? 3 : 6), y0 = cy - 1, y1 = cy + 4;
          const by = new Array<number>(8).fill(0), darkBy = new Array<number>(8).fill(0); let least = 255, sum = 0, darkPiece = 0;
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const k = partAt(x, y), L = lum(x, y); by[k]!++; least = Math.min(least, L);
            if (L < a.dark) { darkBy[k]!++; if (piece(k)) { darkPiece++; sum += L; } }
          }
          return { side: n === 0 ? "the picture's right" : "the picture's left", point: c.point, at: [+c.x.toFixed(1), +c.y.toFixed(1)], box: [x0, y0, x1, y1], by, darkBy, darkPiece, leastLum: +least.toFixed(1), lumOfDarkPiece: darkPiece ? +(sum / darkPiece).toFixed(1) : 0 };
        });
        // the line above the tooth tops
        const bx0 = Math.round(Math.min(corners[0]!.x, corners[1]!.x)) - 20, bx1 = Math.round(Math.max(corners[0]!.x, corners[1]!.x)) + 20, by0 = Math.round(Math.min(corners[0]!.y, corners[1]!.y)) - 25, by1 = by0 + 100;
        const gr = (x: number, y: number): number => { const i = (y * a.W + x) * 4; return lit[i + 1]! / Math.max(lit[i]!, 1); };
        let columns = 0, withLine = 0, linePx = 0; const lineBy = new Array<number>(8).fill(0);
        for (let x = bx0; x < bx1; x++) {
          let top = -1;
          for (let y = by0; y + 6 <= by1; y++) {
            let run = true;
            for (let q = 0; q < 6; q++) if (!(lum(x, y + q) >= 90 && gr(x, y + q) >= 0.7)) { run = false; break; }
            if (run) { top = y; break; }
          }
          if (top < 0 || top - by0 < 4) continue;
          let lip = false;
          for (let y = by0; y < top; y++) if (lum(x, y) >= 60 && gr(x, y) < 0.7) { lip = true; break; }
          if (!lip) continue;
          columns++; let here = 0;
          for (let y = top - 4; y < top; y++) if (lum(x, y) < a.dark) { here++; lineBy[partAt(x, y)]!++; }
          if (here) { withLine++; linePx += here; }
        }
        return { loopPoints, shapesSet, pits, line: { box: [bx0, by0, bx1, by1], columns, columnsWithALine: withLine, px: linePx, by: lineBy } };
        /* eslint-enable @typescript-eslint/no-explicit-any */
      }, { eye: [...SEAT_EYE], aim: [...AIM], fov: FOV, shapes: LAUGH_HOLD, dark: HOLD_DARK, W, H });
      return { hold, head: trial ? `the trial head ${trial}` : "the tree's own head" };
    } finally {
      await ctx.close();
    }
  } finally {
    await browser.close();
    stopSrv();
  }
}

describe("the page's own counts on Donnie's mouth at his laugh's hold, close from the seat's eye (jawOpen 0.6, the upper lip's lift 0.22; 1600 x 900 at 26.3 degrees; B4443)", () => {
  const holds = new Map<string, Promise<{ hold: Hold; head: string }>>();
  const of = (tier: "rough" | "film"): Promise<{ hold: Hold; head: string }> => {
    if (!holds.has(tier)) holds.set(tier, readHold(tier));
    return holds.get(tier)!;
  };
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}, the hold: no px under Lum ${HOLD_DARK} of the mouth's piece stands in the box at either corner of his mouth (10 x 6 px from the lip loop's corner point; bar ${HOLD_PIT_BAR}, Donnie's second's pit row)`, async () => {
      const { hold: h, head } = await of(tier);
      for (const p of h.pits) console.log(`[mouthhold] ${tier}, ${head}, the hold, the corner at ${p.side}: loop point ${p.point} at px ${p.at.join(", ")}, box x ${p.box[0]} to ${p.box[2]}, y ${p.box[1]} to ${p.box[3]}; px by the parts' picture: ${partsSaid(p.by)}; under Lum ${HOLD_DARK}: ${partsSaid(p.darkBy)}; dark px of the mouth's piece ${p.darkPiece} (mean Lum ${p.lumOfDarkPiece}); the box's least Lum ${p.leastLum}`);
      expect(h.shapesSet, "the hold's shapes were set on his head").toBeGreaterThan(0);
      expect(h.loopPoints, "the loop where the lips' skin ends").toBeGreaterThanOrEqual(8);
      expect(h.pits.map((p) => p.darkPiece), `dark px of the mouth's piece in the boxes at the picture's right and left corners (${h.pits.map((p) => partsSaid(p.darkBy.map((n, k) => (PIECE_INDEX.includes(k) ? n : 0)))).join("; ")})`).toEqual([HOLD_PIT_BAR, HOLD_PIT_BAR]);
    }, 480_000);
    it(`${tier}, the hold: the line above the tops of his upper teeth holds no px of the mouth's piece (the 4 px right above each tooth's top under Lum ${HOLD_DARK}; bar ${HOLD_LINE_BAR}; the line's px on his skin printed with no bar)`, async () => {
      const { hold: h, head } = await of(tier);
      const ofPiece = h.line.by.reduce((s, n, k) => s + (PIECE_INDEX.includes(k) ? n : 0), 0);
      console.log(`[mouthhold] ${tier}, ${head}, the hold, the line above the tooth tops: box x ${h.line.box[0]} to ${h.line.box[2]}, y ${h.line.box[1]} to ${h.line.box[3]}; ${h.line.columns} columns with a tooth's top, ${h.line.columnsWithALine} with a line, ${h.line.px} px; by the parts' picture: ${partsSaid(h.line.by)}; of the mouth's piece ${ofPiece}`);
      expect(h.line.columns, "the picture holds his upper row at the hold").toBeGreaterThan(60);
      expect(ofPiece, `px of the line that are the mouth's piece (${partsSaid(h.line.by)})`).toBeLessThanOrEqual(HOLD_LINE_BAR);
    }, 480_000);
  }
});
