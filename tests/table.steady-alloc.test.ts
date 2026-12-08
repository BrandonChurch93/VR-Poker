/**
 * WHAT THE STEP'S LOOK AT "WHAT HAS CHANGED" MAKES (the lead's B2023 (4), Dec 6, 2026: "The table's builder,
 * after the tick's mend of B2005: changedSince the same way, row first, one commit, the MB before and after";
 * (3) of the same: "write into kept arrays instead of new ones"; (2): of a night's 1,598.33 MB the page's
 * builder read 73.26 MB made by src/scenes/table/things.ts, changedSince; STATED by him, on his tree, with
 * the sound's list read and the captions on).
 *
 * HOW IT IS COUNTED (the way of the page's builder's tests/ui.steady-alloc, his harness handed over at 7:36 PM
 * MT; this file's own form of it): the night's engine (src/capture/worldtake.ts) is bundled by esbuild into
 * one file in the machine's temp folder, and on the way src/scenes/table/things.ts is given counters inside
 * the one function `changedSince`: one at its start (a call), one about every array written with brackets,
 * every object written with braces and every `new`, and one about every `.push(`. Nothing else of the file is
 * touched, and nothing of the repo is written. Then night.first of seed 2 is played 7,200 ticks, the hands
 * played for him (silent lengths: the sound's list is not read here, so this is not the page's night tick for
 * tick; captions off).
 *
 * WHAT IS HELD: over those 7,200 ticks changedSince is called (the count counts), makes 0 arrays, 0 objects
 * and 0 pushes, and makes under 7.3 MB by V8's own sampling of the heap (one sample every 4,096 bytes, the
 * collected counted too), the page's builder's way of reading his 73.26 MB. The night's MB in all are printed
 * and not bound.
 *
 * SEEN FAILING twice (MEASURED here, Dec 6, 2026). On a761f2d6's things.ts: 7,199 arrays, 566 pushes, 73.16 MB.
 * With the arrays kept and the pushes gone and nothing else changed: 0, 0, 0 and still 72.83 MB, so the arrays
 * were not what made the MB. What made them: each of the seven numbers of a thing's place and turn was read
 * as "the number, or else NaN", and a number that may be one of two things is boxed on the heap each time it
 * is read (137 things, 7 numbers, each tick). Read plainly it is 2.42 to 2.63 MB (five reads). The bar of 7.3
 * MB is a tenth of what was made before; it is this file's own, chosen by the table's builder, not a ruling.
 *
 * THE SECOND FUNCTION, the same night and the same sampling: stepLetGoRest (letgo.ts), which the table's step
 * calls on every tick, makes under 8.3 MB. SEEN FAILING (MEASURED, Dec 6, 2026) on 86a0afa6's letgo.ts: 82.78
 * MB, on a night where 0 of its 986,400 looks at a thing found one let go. What made them: every thing of the
 * list was walked by `for ... of` and asked for `data.letGo`, which most things' data do not have; walked by
 * its number and asked for its kind first (five kinds can be let go), 0.77 MB. The bar of 8.3 MB is a tenth of
 * what was made before; this file's own, not a ruling.
 *
 * While the night is made (B2100, 3: "The 70.95 MB while the night is made stays NOT MET by name ... cause
 * first"): the table's warm pass (src/scenes/table/warm.ts: free-place calls on a table of its own, outside
 * any tick) runs, and Math.hypot makes 0 bytes under it. SEEN FAILING (MEASURED, Dec 6, 2026) on 6db29687:
 * Math.hypot made 68.50 MB of the 264.07 MB of the table's set-up, a row of numbers on every call. The
 * table's own hypot (hyp.ts) gives the same numbers and makes none (tests/table.hyp.test.ts). What the warm
 * pass makes in all is printed, not barred.
 *
 * THE THIRD ROW, the warm pass's largest maker (the lead's B2229, 4: "its largest maker left, named before the
 * mend"; B2278, 5: "the warm pass, freeBesideStanding first ... row first"): the ring search of the free place,
 * freeBesideStanding (letgo.ts). What it makes when the engine reads it for the first time is not read by this
 * row; what is read is one pass of the same 48 calls made again after the set-up has paid (warm.ts,
 * warmCallsAgain), with letgo.ts counted inside freeBesideStanding as things.ts is inside changedSince: it
 * makes at most 4 empty lists a call (`away`, `homed`, `atHome`, and `keptFree` when none is handed in) and
 * none for a ring, and under 1.36 MB in its own frame. SEEN FAILING (MEASURED, Dec 7, 2026) on 6a92fe0b's
 * letgo.ts: 86 calls, 10,220 empty lists (118.8 a call: five lists of discs, one of the discs near a ring and
 * two of headings in each call, and one more for each of 9,606 rings), 5.23 and 5.28 MB (two reads; 5.35 to
 * 5.44 MB by a probe of the same calls under tsx). The bar of 1.36 MB is a quarter of 5.44; this file's own,
 * not a ruling. The pass's MB in all are printed and not bound.
 *
 * THE FOURTH ROW, the next maker under the warm pass, named before its mend (B2229, 4): a thing's outline on
 * the felt, footprintOf (landing.ts), asked for the laid thing at every place the ring search reads. The same
 * pass of the 48 calls made again, landing.ts counted inside footprintOf: it makes at most 8 lists with
 * something in them a call (its corners), and under 8.1 MB in its own frame and in the walks it starts (V8's
 * `next`, which steps a `for ... of` and a list taken apart by name, counted to the function that starts it).
 * SEEN FAILING (MEASURED, Dec 7, 2026) on 7a780372's landing.ts: 5,552 calls, 79,612 such lists (14.3 a call;
 * 24 for each of 3,220 boxes: seven lists of the two signs, eight corners before the turn, eight after, the
 * way up; 1 for each of 2,332 round things standing), 10.60 and 10.83 MB in its own frame and 5.43 and 5.69 MB
 * in its walks, of a pass of 47.27 and 47.28 MB. The bar of 8.1 MB is half of 16.2; this file's own, not a
 * ruling. That the outline's numbers are the same to the last bit is held by tests/table.landing.test.ts.
 *
 * THE FIFTH ROW, the pass's largest maker left, named before its mend (B2229, 4; B2341, 5: "then the pass's
 * largest maker"): the number hyp2 gives (hyp.ts), which comes back in a box of its own on the heap, 16 bytes
 * each. No list and no object is written where it is made, so no counter in the code can count it; it is read
 * by size: of V8's samples of the pass under the frame gapBetween 10,673 of 10,677 were of one size, under
 * shortOfGap 8,107 of 8,664 and under depthBetween 1,321 of 1,321, and that size (528 bytes a sample) is the
 * one a thing of 16 bytes gives, which a boxed number is (a probe of the same pass with one sample every 512
 * bytes; not in the repo; that they are numbers is STATED from the size, not read). The engine folds a function it knows into the one that calls it, and what the
 * folded one makes is then read under the caller's frame; so the row reads hyp2's own frame and the four
 * frames that ask it over and over under the pass and make next to nothing else there (segDist, gapBetween,
 * depthBetween in landing.ts; shortOfGap in letgo.ts): under 2.56 MB together. SEEN FAILING (MEASURED, Dec 7,
 * 2026) on e9c5a649's hyp.ts: 10.24, 10.63 and 10.69 MB (gapBetween 5.18 to 5.43, shortOfGap 4.26 to 4.37,
 * depthBetween 0.56 to 0.61, hyp2 0.17 to 0.33, segDist 0.00), of a pass of 33.29 to 34.34 MB. The bar of 2.56
 * MB is a quarter of 10.24; this file's own, not a ruling, and it stands on this file's own reading as the
 * third and fourth do. The cause was read by a probe on the same bundle (not in the repo): with hyp2's last
 * line put in segDist as a plain root, gapBetween's frame made 0.07 MB where it had made 5.49; with the two
 * names `Infinity` and `NaN` no longer read on hyp2's ways out, 0.07 MB again. That hyp2's numbers are the
 * same to the last bit is held by tests/table.hyp.test.ts.
 *
 * THE SIXTH ROW, the next maker, chosen by what the page's built bundle shows and not by Node (the lead's
 * B2385, 3): `lack`, the function inside freeBesideStanding (letgo.ts) that says how far a laid thing is short
 * of lying at a place, and the hyp2 it asks twice for every corner of the laid thing's outline. WHAT THIS ROW
 * READS AND WHAT IT DOES NOT: it counts, in Node, the askings of hyp2 that are written inside lack, over the
 * same pass of the 48 calls made again: at most 4.9 a call. It does not read MB in the browser, and Node's MB
 * do not show this maker (Node folds hyp2 into lack; lack's own frame is printed here and not bound). The MB
 * are a probe's (not in the repo): the built bundle (Vite, this repo's config), headless Chrome for Testing
 * 159.0.8154.6, the browser's own sampling of the heap over the same pass, on 22b60e6c: the pass 18.06, 18.28
 * and 18.80 MB, lack's own frame 2.58 to 2.83 MB and hyp2 asked from lack 1.46 MB; there hyp2 is not folded
 * into lack, and each asking hands two numbers over and takes one back (that these are boxed is STATED from
 * the frames, not read). SEEN FAILING (MEASURED, Dec 7, 2026) on 22b60e6c's letgo.ts: 3,441 calls of lack,
 * 67,403 askings of hyp2 written in it (19.6 a call), twice. The bar of 4.9 is a quarter of 19.6; this file's
 * own, not a ruling. So the row holds the way lack is written, which a mend could meet without one MB less in
 * the page; what the page's bundle makes after the mend is read by the same probe and said in the mend's
 * commit, and is on no row. Headset: UNKNOWN.
 *
 * THE SEVENTH ROW, the same maker read again after its first mend (cb986b30), which was not enough: the
 * function lack now asks, farthestCorner (letgo.ts), asks no function for a corner; hyp2 is asked 0 times
 * where farthestCorner is written. Why: the same probe in the page's built bundle read cb986b30 two ways on
 * the same code. Sixteen reads of the pass, turn about with other code: on seven of them lack's own frame
 * made 0.45 to 0.78 MB and the pass 14.65 to 15.99 MB; on nine lack's own frame made 1.72 to 2.02 MB, hyp2
 * asked from lack 0.97 to 1.43 MB, and the pass 17.24 to 19.07 MB (22b60e6c before it, eight reads: 18.11 to
 * 20.52 MB, lack's own frame 2.49 to 2.76 MB). On the nine no frame of farthestCorner is seen and hyp2 is
 * read under lack: the engine had folded farthestCorner into lack and not hyp2 into it, so each corner's
 * number came back from an asking again (STATED from the frames; which of the engine's makers ran lack is
 * not read). With hyp2's steps written out where the corners are walked there is no asking a corner whether
 * the engine folds or not: eight reads, lack's own frame 0.51 to 0.85 MB on all eight. This row counts what
 * is written, in Node, as the sixth does, and reads no MB. SEEN FAILING (MEASURED, Dec 7, 2026) on cb986b30's
 * letgo.ts: 6,882 calls of farthestCorner, 64,368 askings of hyp2 written in it. Headset: UNKNOWN.
 *
 * THE EIGHTH ROW (the lead's B2402, 3: laid after lack "as its own commit with its two rows"): the outline
 * around a set of points, hullOf (landing.ts), asked for every box's eight corners and for every pile. The
 * same pass, landing.ts counted inside hullOf: no list and no push is written in it, and in Node it makes
 * under 1.56 MB in its own frame and in all it starts (V8's sort and the function that tells the sort which
 * of two points comes first, among them). SEEN FAILING (MEASURED, Dec 7, 2026) on 98d3cac4's landing.ts:
 * 3,571 calls, 10,713 lists written (3,571 with something in them, 7,142 empty: the sorted copy and the two
 * chains of each call) and 77,416 pushes; in Node 1.99 and 2.10 MB in its own frame and 4.25 and 4.48 MB in
 * all it starts (3.08 and 3.19 MB of those in V8's sort). The bar of 1.56 MB is a quarter of 6.24; this
 * file's own, not a ruling, and it stands on Node's reading as the third, fourth and fifth do. The page's
 * built bundle, by the probe (not in the repo), six reads of the pass on 98d3cac4: hullOf's own frame 1.26
 * to 1.38 MB and V8's sort 0.25 to 0.35 MB, of a pass of 15.01 to 15.69 MB five times and 17.57 MB once.
 * That the outline is the same points in the same order is held by tests/table.landing.test.ts (20,000
 * drawn sets). Headset: UNKNOWN.
 *
 * THE NINTH ROW, the next maker by the page's built bundle (the lead's B2402, 1: "the MB that count are the
 * browser's by your probe, and the rows in Node count what is written"): the outline of the laid thing at
 * every place the ring search reads. lack asked footprintOf for it, which makes a list for every corner and
 * one more for the outline, and the outline is read and dropped before the next place is read. The row counts
 * in Node, over the same pass, the askings of footprintOf written in lack that are made: 0. SEEN FAILING
 * (MEASURED, Dec 7, 2026) on f28aa783's letgo.ts: 3,441 calls of lack, 3,441 askings of footprintOf. The page's
 * built bundle by the probe (not in the repo), six reads of the pass on f28aa783: footprintOf's own frame
 * 3.15 to 3.37 MB of a pass of 13.04 to 14.14 MB. This row reads no MB. Headset: UNKNOWN.
 *
 * THE TENTH ROW, the second maker that read two ways on the same code (the lead's B2449, 2: "name it by its
 * frames before any mend, row first"). Its frame: segDist's own (landing.ts), the way from a corner of one
 * outline to an edge of another, asked twice by gapBetween for every pair of edges and by nothing else. The
 * page's built bundle by the probe (not in the repo; headless Chrome for Testing 159.0.8154.6), the pass of
 * the warm calls made again, MEASURED, Dec 7, 2026: on f28aa783 two of fourteen reads with the five frames a
 * number of hyp2 comes back in at 3.60 and 5.09 MB against 1.40 to 1.70 MB on the twelve; on 71b1dae5 one of
 * twenty-four reads with segDist's own frame at 2.25 MB (the five at 3.72 MB, the pass 13.53 MB) and the
 * twenty-three with it at 0.00 MB (the five 1.48 to 1.81 MB), then none of thirty and one of sixty more
 * (2.15 MB): two of 114 reads in all. Why the engine now
 * and then keeps segDist's number in a form of its own on the heap is not proven. The row counts in Node, over
 * the same pass, the askings of segDist written in gapBetween that are made: 0. SEEN FAILING on 71b1dae5's
 * landing.ts: 6,326 calls of gapBetween, 350,650 askings of segDist. This row reads no MB, and a
 * reading that falls on one read in twenty or fewer is not one a row here can hold. Headset: UNKNOWN.
 *
 * THE ELEVENTH ROW AND THE TWELFTH, the next maker in the pass by the page's built bundle: what the function letGoShortAt
 * gives back (letgo.ts) asks at every place the ring search reads. It asked reachOf for the laid thing's
 * reach, which made the thing's outline anew (a list a corner and one for the outline) though the outline was
 * in its hand, and asked groundAt whether the place is on the felt, which makes an object to say so. The rows
 * count in Node, over the same pass, inside letGoShortAt and the function it gives back: the eleventh the
 * askings of reachOf, at most 1 for each call of letGoShortAt (the reach of a thing that falls is read once a
 * call and kept), and the twelfth the askings of groundAt, 0. SEEN FAILING on ff62ceae's letgo.ts: 39 calls of
 * letGoShortAt, 1,641 askings of reachOf, 1,617 askings of groundAt. The page's built
 * bundle by the probe (not in the repo), 100 reads of the pass on ff62ceae: reachOf's own frame 0.38 to
 * 0.63 MB, groundAt's 0.26 to 0.43 MB, footprintOf's 0.76 to 1.05 MB and roundPoly's 0.45 to 0.71 MB (both
 * asked by others too), of a pass of 10.96 to 13.20 MB. These rows read no MB. Headset: UNKNOWN.
 *
 * THE THIRTEENTH ROW, the largest maker left in the pass by the page's built bundle: the function letGoShortAt
 * gives back, in its own frame and in hyp2 asked from it. The page's built bundle by the probe (not in the
 * repo), 100 reads of the pass on 0e5b7d2e: 9.28 to 10.41 MB, of them 1.02 to 1.36 MB in that function's own
 * frame and 0.34 to 0.61 MB in hyp2 asked from it. By the sizes of V8's samples in that frame (one read): 163
 * of 12 bytes, a number each, and 100 of 20 bytes, the object a walk with `for ... of` makes at every step
 * where the engine has not made the code fast. It walked the outline's corners so at every place, asking
 * hyp2 at each corner and taking the same sum twice at each. The row counts in Node, over the same pass,
 * inside letGoShortAt and the function it gives back: the walks started with `for ... of`, 0; and hyp2's
 * askings, at most 6.4 a place read (half of what it asked before; what is left is one for the place and
 * one for each thing that stands near where the thing may fall). SEEN FAILING on 0e5b7d2e's letgo.ts: 39
 * calls of letGoShortAt, 2,014 places read, 1,995 walks, hyp2 asked 25,947 times (12.9 a place). This row
 * reads no MB. Headset: UNKNOWN.
 *
 * THE FOURTEENTH ROW, the largest maker left in the pass by the page's built bundle: standingFor (letgo.ts),
 * which makes what a laid thing is read against, once for each reading of a free place and once more for the
 * thing's home. The page's built bundle by the probe (not in the repo), four reads of the pass on 8314e5eb:
 * 8.42 to 9.91 MB, of them 0.93 to 1.11 MB in standingFor's own frame (the next: hyp2 0.85 to 0.96, lack 0.54
 * to 0.88, laid 0.69 to 0.74, blocker 0.59 to 0.72). It made an object for each thing on the table in every
 * call (the thing, its kind and its reach) and four lists that grew a push at a time. The row counts in
 * Node, over the same pass, inside standingFor: the objects made where it is written, at most 4 a call (what
 * it gives back, the two lists it makes at their full length at once, and one for the one outline kept free);
 * and its own frame's MB, under 0.65 (half of the middle of what it made before). SEEN FAILING on 8314e5eb's
 * letgo.ts: 60 calls of standingFor, 8,280 objects (138.0 a call), 17,568 pushes (292.8 a call), and over
 * eight reads 1.19 to 1.46 MB in its own frame, the middle 1.31, of a pass of 9.97 to 11.15 MB. Headset: UNKNOWN.
 *
 * THE FIFTEENTH ROW, blocker under blockersOf (landing.ts). After the fourteenth's mend the page's built
 * bundle by the probe, four reads of the pass on fe3307e8: 7.51 to 7.74 MB, the largest hyp2 0.85 to 0.99 MB,
 * then laid 0.66 to 0.68, blocker 0.53 to 0.59, blockersOf 0.53 to 0.60. hyp2 is asked 351,523 times in the
 * pass in Node; a number of its comes back on the heap where the frame that asks is not made fast, and on the
 * page such frames were blocker (0.16 MB of hyp2's), groundYAt (0.14) and blockersOf (0.12). blockersOf makes
 * a blocker anew in every call for each of the 21 fixed places (the pot's disc and four seats' five card
 * places), which do not move: the middle of its outline and the circle around it, a hyp2 for every corner.
 * The row counts in Node, over the same pass, inside blockersOf: where blocker is asked by name, under 21 a
 * call (none for a fixed place); and what blocker makes in its own frame under blockersOf, under 0.08 MB
 * (half of what it made before). SEEN FAILING on fe3307e8: blockersOf called 39 times, blocker asked 1,170
 * times (30.0 a call), 936 objects, 936 lists with something in them, 5,577 pushes; blocker's own frame under
 * it over eight reads 0.13 to 0.20 MB (0.13, 0.15, 0.16, 0.16, 0.17, 0.17, 0.19, 0.20), blockersOf's own
 * 0.18 to 0.23 MB, of a pass of 8.58 to 10.00 MB. Headset: UNKNOWN.
 *
 * THE SIXTEENTH ROW, laid (queries.ts, placeNear): what the search is given to lay the thing at each place
 * it reads. After the fifteenth's mend the page's built bundle by the probe, four reads of the pass on
 * ee946d00: 6.73 to 6.94 MB; hyp2 0.68 to 0.88 MB, spread over its askers (the largest 0.19 to 0.27); laid
 * 0.71 to 0.74, the largest made in one place. For every place read it made a list of one thing, a copy of
 * the thing, a place for it and a copy of its data, and the search reads the thing and drops it before the
 * next place. The row counts in Node, over the same pass, inside laid (the one for any thing but the fan;
 * the fan's own is not counted): no object and no list made where it is written; and its own frame's MB,
 * under 0.72 (half of what it made before). The one file's counting is taught a function written without a
 * body of its own for this row (`=> what it gives back`). SEEN FAILING on ee946d00: laid called 3,440 times,
 * 6,880 objects and 6,880 lists (2.0 of each a call); its own frame over eight reads 1.40 to 1.58 MB (1.40,
 * 1.41, 1.43, 1.43, 1.48, 1.50, 1.57, 1.58), of a pass of 8.63 to 9.50 MB. Headset: UNKNOWN.
 *
 * THE SEVENTEENTH ROW, lack's own lists (letgo.ts, freeBesideStanding). After the sixteenth's mend the page's
 * built bundle by the probe, four reads of the pass on a3764af3: 5.92 to 6.45 MB; hyp2 0.72 to 0.82 MB, spread
 * over its askers; lack 0.54 to 0.81, the largest made in one place; blockersOf 0.46 to 0.56; footprintOf 0.39
 * to 0.53. At every place read lack made a list of the place to ask for the laid thing with, a list of the
 * thing's middle, and walked the laid things with `for ... of`. The row counts in Node, over the same pass,
 * inside lack: no list and no object made where it is written, no walk started with `for ... of`; and its
 * own frame's MB, under 0.28 (half of what it made before). SEEN FAILING on a3764af3: lack called 3,441
 * times, 6,882 lists (2.0 a call), 3,544 walks (1.0 a call); its own frame over eight reads 0.44 to 1.26 MB
 * (0.44, 0.50, 0.51, 0.55, 0.57, 0.58, 1.25, 1.26: two of the eight read twice the others; why, UNKNOWN), of
 * a pass of 6.74 to 8.26 MB. Headset: UNKNOWN.
 *
 * THE EIGHTEENTH ROW, the place rule: the function letGoShortAt gives back (letgo.ts), which the search asks
 * at every place it reads. After the seventeenth's mend the page's built bundle by the probe, four reads of
 * the pass on a29dbb36: 5.32 to 5.87 MB; hyp2 0.67 to 0.83 MB, the most of it (0.22 to 0.25) asked by this
 * function; blockersOf 0.51 to 0.57; footprintOf 0.40 to 0.43; this function's own frame 0.29 to 0.39. Where
 * it is written it makes a list of the place for shortOfGap, another for the line's rule, and four for each
 * standing thing whose circle is near; and it asks hyp2 for every standing thing at every place a falling
 * thing may rest. The row counts in Node, over the same pass, inside that function alone (in the one file it
 * is held under a name before it is given back, so that V8's sampling names its frame; the code is not
 * changed for it): no list and no object made where it is written; hyp2 asked at most 2.2 times a place (half
 * of what it asked before); and the MB of its own frame and hyp2's under it, under 0.14 (half of what they
 * made before). SEEN FAILING on a29dbb36: the function called 1,975 times, 2,946 lists (1.5 a place), hyp2
 * asked 8,779 times (4.4 a place); its own frame and hyp2's under it over eight reads 0.26 to 0.32 MB (0.26,
 * 0.26, 0.28, 0.29, 0.30, 0.30, 0.32, 0.32), hyp2's part of that 0.00 to 0.03, of a pass of 6.36 to 7.45 MB.
 * Headset: UNKNOWN.
 *
 * THE NINETEENTH ROW, blockersOf's own frame (landing.ts). After the eighteenth's mend the page's built bundle
 * by the probe, eight reads of the pass on f9db0014: 4.67 to 5.66 MB; blockersOf 0.49 to 0.63 MB in its own
 * frame, the largest made in one place (hyp2 0.50 to 0.65, spread over its askers; footprintOf 0.36 to 0.52).
 * In every call it makes a list of the piles with an object for each, a function for `find` at every thing it
 * reads, a list for every pile of more than one, and walks the things and the piles with `for ... of`. The
 * row counts in Node, over the same pass, inside blockersOf: at most 2 lists and objects a call where it is
 * written (the list it gives back, and what a pile made anew needs; a function written there counts as an
 * object each time it is made); no walk started with `for ... of`; and its own frame's MB, under 0.10 (half
 * of what it made before). SEEN FAILING on 782ee626: blockersOf called 39 times, 9 lists with something in
 * them, 429 empty lists and 4,767 objects, 5,205 in all (133.5 a call), 5,651 pushes, 78 walks (2.0 a call);
 * its own frame over eight reads 0.15 to 0.25 MB (0.15, 0.17, 0.17, 0.20, 0.21, 0.21, 0.22, 0.25), of a pass
 * of 6.32 to 7.41 MB. Headset: UNKNOWN.
 *
 * THE TWENTIETH ROW, whether `lack` is fast when the set-up ends, and stays so. The seventeenth row's MB line
 * read red at times on code that had not changed: 0.70 and 0.95 MB against its bar of 0.28 in 2 of 18 reads
 * alone and once in the file whole, the other reads 0.05 to 0.09 MB (MEASURED, Dec 7, 2026, on 505474c3). In
 * a red read lack's own frame held 244 samples of 4,112 bytes against 15 to 24 in a green one: numbers made
 * one by one, as code the engine has not made fast makes them. The engine's own trace says why (V8,
 * --trace-opt --trace-deopt): it makes lack fast for the forms it has met, and throws that fast code away the
 * first time another form comes; from then lack runs slow until the engine has made it fast again, which took
 * it about one whole pass of the calls. Where the throw came late in the set-up, lack was slow when the set-up
 * ended, which is when the table's first asking in a tick comes.
 *
 * This row runs the night's start and one pass of the calls in a process of its own, out of the one file as
 * esbuild makes it with nothing counted in it, with the engine's trace on, and reads the trace: lack is made
 * fast at least once (the count counts) and is thrown away 0 times. It reads the engine's own words, which
 * are V8's of this Node; where they change the first count fails and says so. The bar is 0 and is this row's
 * own. On the code before any mend (505474c3) it failed 3 of 8 reads, each time one throw, "wrong map" at
 * bytecode offset 908 of lack (where it reads the at-home mark of a thing), and passed 5 of 8: when the engine
 * makes lack fast is not the same from run to run, so a form that comes late is caught only in some. With the
 * engine made to make its fast code at the call that asks for it (--no-concurrent-recompilation) the same
 * code read 0 throws 2 of 2, so that way of running is not this row's.
 * After the mends (the at-home marks one kind of store, letgo.ts; one function and one copy for one laid
 * thing, queries.ts, held by tests/table.onemaking.test.ts): this row 40 of 40 reads, and the seventeenth
 * row's MB line 0.03 to 0.10 MB in 90 reads alone, none red, where it read 0.79 and 1.02 MB in 2 of 30 before
 * (MEASURED, Dec 7, 2026, on 9d5a0ecc and 9d512b6f; the 30 reads before and after, each with its collections
 * and what the engine did to lack, are in the message of commit 1d00aea8). Not proven: that no fourth late
 * form exists. The fan is not among the warm calls, and its cards are handed in by another function.
 * Headset: UNKNOWN; the trace is Node's on this machine.
 *
 * THE LAST ROW, what this file's own worker holds. Every row above makes the night's engine in one file and
 * loads it, and a file once loaded is never let go. The last row reads the heap in use when the rows above
 * are done: under half of the heap Node gives a process here (v8's heap_size_limit; 2,096 MB on this
 * machine). It reads the whole file and fails when run by itself. SEEN FAILING (MEASURED, Dec 7, 2026) on
 * e1cef6b8, the files loaded through Vitest's own runner: the heap in use after each of the twelve rows it had then, 173,
 * 387, 490, 646, 814, 961, 1,118, 1,290, 1,436, 1,603, 1,762 and 1,898 MB, about 155 MB a row; and on a merge
 * of e1cef6b8 with the join's b8784816 (never pushed), where the one file is larger, the worker died in the
 * twelfth row both times it was run: "FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap
 * out of memory", at 2,111 MB. With ten rows the same merge passed (cbce6d52). The bar is this file's own.
 * The mend is in this file: the one file is loaded by Node itself and not through Vitest's runner, which made
 * each 5 MB file over and kept it. MEASURED after it, six reads of the file: 197 to 199 MB in use at the last
 * row, the file in 13.40 to 14.76 s (78.30 to 83.74 s before), the first row's set-up 102.47 to 107.44 MB in
 * all and 96.39 to 101.42 MB under warmFreePlace, the third row's pass 9.89 to 11.02 MB.
 *
 * WHICH READING THE BARS OF THE THIRD AND FOURTH ROWS STAND ON (the lead's B2320, 3: "say in that row which
 * reading the bar stands on and why"): this file's own, which is the bundle made by esbuild, run here with the
 * counters in, over one pass of the calls made again after the set-up. They do not stand on the probe under
 * tsx (the table's init alone, no night, no counters; not in the repo), which read the set-up at 199.59 and
 * 206.78 MB where this file's first row read 177.57 and 179.11 MB on the same code (MEASURED, Dec 7, 2026).
 * Why this reading: a row can hold only what it reads itself on every run. Why the pass made again and not
 * the set-up: on one commit (7a780372) the set-up read 176.59 and 181.09 MB alone and 190.29 MB beside the
 * battery, a spread of 13.70 MB, while the pass made again read 46.44 to 47.21 MB over eight reads, the one
 * beside the battery among them, a spread of 0.77 MB. Why the two ways differ is not proven; the probe's code
 * is built another way (each file apart, each function named through a helper).
 * Headset: UNKNOWN; the MB are Node's on this machine.
 */
import fs from "node:fs";
import inspector from "node:inspector";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import v8 from "node:v8";
import { describe, expect, it } from "vitest";

const req = createRequire(import.meta.url);
/** The one files this worker has loaded: each row above the last loads one. */
let loaded = 0;
/** The rows above the last. */
const ROWS_ABOVE = 19;
const TICKS = 7200;
const SEED = 2;
const FN = "changedSince";
/** A tenth of the 73.16 MB changedSince made on these 7,200 ticks before it read its numbers plainly. */
const MB_BAR = 7.3;
/** The rest of the let-go things, letgo.ts: looked at on every tick of the table's step. */
const REST = "stepLetGoRest";
/** A tenth of the 82.78 MB stepLetGoRest made on these 7,200 ticks before it read a thing's kind first. */
const REST_BAR = 8.3;
/** The table's warm pass, warm.ts: run once when the table is set up, outside any tick. */
const WARM = "warmFreePlace";

/** The ring search of the free place, letgo.ts: the warm pass's calls end in it. */
const RINGS = "freeBesideStanding";
/** Empty lists it may make in a call: `away`, `homed`, `atHome`, and `keptFree` when none is handed in. */
const EMPTY_A_CALL = 4;
/** A quarter of the 5.44 MB it made in its own frame over one pass of the warm calls made again (see the head). */
const RINGS_BAR = 1.36;

interface Tally { calls: number; arrays: number; objects: number; pushes: number; empty: number; asks: number; walks?: number; inner?: number }
/**
 * `asks`: a function's name; where it is asked by that name inside `fn` is counted too (only when given).
 * `walks`: the walks started with `for ... of` inside `fn` are counted, and the calls of the functions with a
 * body of their own written inside `fn` (`inner`; only when given).
 * `given`: a name for the function `fn` gives back (`return (...) => { ... }`, written in `fn` itself). Only
 * what is written inside that function is counted, its calls are `inner`, and in the one file it is held
 * under that name before it is given back, so that V8's sampling names its frame (only when given).
 * `closures`: each function written inside `fn` counts as an object made whenever it is made (a function
 * handed to `find` is made anew on every asking; only when given).
 */
interface Counted { file: RegExp; fn: string; asks?: string; walks?: true; given?: string; closures?: true }
/** What is counted in the first two rows: things.ts, inside changedSince. */
const IN_CHANGED: Counted = { file: /src[\\/]scenes[\\/]table[\\/]things\.ts$/, fn: FN };
/** What is counted in the third: letgo.ts, inside freeBesideStanding. */
const IN_RINGS: Counted = { file: /src[\\/]scenes[\\/]table[\\/]letgo\.ts$/, fn: RINGS };
/** A thing's outline on the felt, landing.ts: asked for the laid thing at every place the ring search reads. */
const FOOT = "footprintOf";
/** Lists with something in them it may make in a call: its eight corners (a round thing standing makes none here). */
const FOOT_A_CALL = 8;
/** What is counted in the fourth: landing.ts, inside footprintOf. */
const IN_FOOT: Counted = { file: /src[\\/]scenes[\\/]table[\\/]landing\.ts$/, fn: FOOT };
/** Half of the 16.2 MB it made in its own frame and in the walks it started over one pass of the warm calls made again (see the head). */
const FOOT_BAR = 8.1;
/** What the ring search asks of every place: how far the laid thing is short of lying there, letgo.ts, inside freeBesideStanding. */
const LACK = "lack";
/** What is counted in the sixth: letgo.ts, inside lack, and where lack asks hyp2 by name. */
const IN_LACK: Counted = { file: /src[\\/]scenes[\\/]table[\\/]letgo\.ts$/, fn: LACK, asks: "hyp2" };
/** Askings of hyp2 written in lack that it may make in a call: a quarter of the 19.6 it made (see the head). */
const LACK_ASKS_A_CALL = 4.9;
/** What lack asks for the corner of an outline farthest from a point, letgo.ts. */
const FAR = "farthestCorner";
/** What is counted in the seventh: letgo.ts, inside farthestCorner, and where it asks hyp2 by name. */
const IN_FAR: Counted = { file: /src[\\/]scenes[\\/]table[\\/]letgo\.ts$/, fn: FAR, asks: "hyp2" };
/** The outline around a set of points, landing.ts: asked for every box's eight corners and for every pile of things. */
const HULL = "hullOf";
/** What is counted in the eighth: landing.ts, inside hullOf. */
const IN_HULL: Counted = { file: /src[\\/]scenes[\\/]table[\\/]landing\.ts$/, fn: HULL };
/** A quarter of the 6.62 MB it made in Node in its own frame and in all it started over one pass of the warm calls made again (see the head). */
const HULL_BAR = 1.56;
/** What is counted in the ninth: letgo.ts, inside lack, and where lack asks footprintOf by name. */
const IN_LACK_FOOT: Counted = { file: /src[\\/]scenes[\\/]table[\\/]letgo\.ts$/, fn: LACK, asks: "footprintOf" };
/** The gap between two outlines, landing.ts. */
const GAP = "gapBetween";
/** What is counted in the tenth: landing.ts, inside gapBetween, and where it asks segDist by name. */
const IN_GAP_SEG: Counted = { file: /src[\\/]scenes[\\/]table[\\/]landing\.ts$/, fn: GAP, asks: "segDist" };
/** What says how far a thing is short of lying at a place, letgo.ts: letGoShortAt and the function it gives back. */
const SHORT = "letGoShortAt";
/** What is counted in the eleventh: letgo.ts, inside letGoShortAt, and where reachOf, then groundAt, is asked by name there. */
/** hyp2's askings at one place the function letGoShortAt gives back reads, at the most: half of the 12.9 it asked before (see the head, the thirteenth row). */
const SHORT_HYP_A_PLACE = 6.4;
const IN_SHORT_REACH: Counted = { file: /src[\\/]scenes[\\/]table[\\/]letgo\.ts$/, fn: SHORT, asks: "reachOf" };
const IN_SHORT_GROUND: Counted = { file: /src[\\/]scenes[\\/]table[\\/]letgo\.ts$/, fn: SHORT, asks: "groundAt" };
/** What is counted in the thirteenth: letgo.ts, inside letGoShortAt: the walks started with `for ... of`, the calls of the function it gives back, and where hyp2 is asked by name. */
const IN_SHORT_WALKS: Counted = { file: /src[\\/]scenes[\\/]table[\\/]letgo\.ts$/, fn: SHORT, asks: "hyp2", walks: true };
/** The frames a number of hyp2 comes back in: hyp2 itself (hyp.ts), and the four that ask it over and over under the warm pass (landing.ts, letgo.ts). */
const BOXED = ["hyp2", "segDist", "gapBetween", "depthBetween", "shortOfGap"] as const;
/** A quarter of the 10.24 MB those frames made over one pass of the warm calls made again (see the head). */
const BOXED_BAR = 2.56;
/** What a laid thing is read against, letgo.ts: made once for each reading of a free place (and once more for its home). */
const STANDING = "standingFor";
/** What is counted in the fourteenth: letgo.ts, inside standingFor. */
const IN_STANDING: Counted = { file: /src[\\/]scenes[\\/]table[\\/]letgo\.ts$/, fn: STANDING };
/** Objects it may make in a call where it is written: what it gives back, its two lists made once, and one for the one outline kept free. */
const STANDING_OBJECTS_A_CALL = 4;
/** Half of the 1.31 MB (the middle of eight reads) it made in its own frame over one pass of the warm calls made again (see the head). */
const STANDING_BAR = 0.65;
/** What a sliding thing must stay clear of, landing.ts: made for every reading of a place a thing may be let go at. */
const BLOCKERS = "blockersOf";
/** What makes one of them from an outline, landing.ts: its middle and the circle around it. */
const BLOCKER = "blocker";
/** What is counted in the fifteenth: landing.ts, inside blockersOf, and where it asks blocker by name. */
const IN_BLOCKERS: Counted = { file: /src[\\/]scenes[\\/]table[\\/]landing\.ts$/, fn: BLOCKERS, asks: BLOCKER };
/** The fixed places: the pot's disc and each of four seats' five card places. They do not move. */
const FIXED_PLACES = 21;
/** Askings of blocker written in blockersOf that it may make in a call: under one for each fixed place (it made 30.0 before, 21 of them for the fixed places; see the head). */
const BLOCKER_ASKS_A_CALL = FIXED_PLACES - 1;
/** Half of the 0.165 MB (between the two middle reads of eight) blocker made in its own frame under blockersOf over one pass of the warm calls made again (see the head). */
const BLOCKER_BAR = 0.08;
/** What the search is given to lay the thing at a place it reads, queries.ts (placeNear): the one for any thing but the fan (the fan's own is written laid2 in the one file and is not counted). */
const LAID = "laid";
/** What is counted in the sixteenth: queries.ts, inside laid. */
const IN_LAID: Counted = { file: /src[\\/]scenes[\\/]table[\\/]queries\.ts$/, fn: LAID };
/** Half of the 1.455 MB (between the two middle reads of eight) laid made in its own frame over one pass of the warm calls made again (see the head). */
const LAID_BAR = 0.72;
/** What is counted in the seventeenth: letgo.ts, inside lack: the lists made where it is written and the walks started with `for ... of`. */
const IN_LACK_LISTS: Counted = { file: /src[\\/]scenes[\\/]table[\\/]letgo\.ts$/, fn: LACK, walks: true };
/** Half of the 0.56 MB (between the two middle reads of eight) lack made in its own frame over one pass of the warm calls made again (see the head). */
const LACK_BAR = 0.28;
/** What is counted in the nineteenth: landing.ts, inside blockersOf: the lists and objects made where it is written (a function written there among them), the pushes, and the walks started with `for ... of`. */
const IN_BLOCKERS_MADE: Counted = { file: /src[\\/]scenes[\\/]table[\\/]landing\.ts$/, fn: BLOCKERS, walks: true, closures: true };
/** Lists and objects blockersOf may make in a call where it is written, at the most: the list it gives back, and what a pile made anew needs (it made 133.5 a call before; see the head). */
const BLOCKERS_MADE_A_CALL = 2;
/** Half of the 0.205 MB (between the two middle reads of eight) blockersOf made in its own frame over one pass of the warm calls made again (see the head). */
const BLOCKERS_BAR = 0.1;
/** The name the function letGoShortAt gives back is held under in the one file of the eighteenth row (it has none where it is written). */
const PLACE_RULE = "placeRuleGiven";
/** What is counted in the eighteenth: letgo.ts, inside the function letGoShortAt gives back: the lists made where it is written, its calls, and where hyp2 is asked by name. */
const IN_PLACE_RULE: Counted = { file: /src[\\/]scenes[\\/]table[\\/]letgo\.ts$/, fn: SHORT, asks: "hyp2", given: PLACE_RULE };
/** hyp2's askings at one place the function letGoShortAt gives back reads, where that function is written, at the most: half of the 4.4 it asked before (see the head). */
const PLACE_RULE_HYP_A_PLACE = 2.2;
/** Half of the 0.295 MB (between the two middle reads of eight) the function letGoShortAt gives back made in its own frame and hyp2's under it over one pass of the warm calls made again (see the head). */
const PLACE_RULE_BAR = 0.14;
interface Night { engine: { step: (ticks: number) => void; world: { tick: number; things: unknown }; ctx: { clock: unknown } } }
interface Made { startNight: (o: Record<string, unknown>) => Night; warmCallsAgain: (things: unknown, clock: unknown) => () => number }
interface HeapNode { callFrame: { functionName: string; url: string }; selfSize: number; children?: HeapNode[] }

/** The night's engine in one file, one file of the table counted inside one function (`within`). Gives the module and the way to remove it. */
const bundled = async (within: Counted = IN_CHANGED): Promise<Made & { counted: number; givens: number; file: string; remove: () => void }> => {
  const esbuild = req("esbuild");
  const { parseSync } = await import("rolldown/experimental");
  const { walk } = await import("estree-walker");
  const MagicString = (await import("magic-string")).default;
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vrpoker-table-alloc-"));
  const file = path.join(dir, "night.mjs");
  let counted = 0;
  let givens = 0;
  const count = {
    name: `count-in-${within.fn}`,
    setup(build: { onLoad: (o: { filter: RegExp }, f: (a: { path: string }) => { contents: string; loader: string }) => void }) {
      build.onLoad({ filter: within.file }, (a) => {
        const { code } = esbuild.transformSync(fs.readFileSync(a.path, "utf8"), { loader: "ts", target: "es2022", format: "esm" });
        const ms = new MagicString(code);
        let inside = 0;
        /** How many functions deep in `fn` the walk is (1 in `fn` itself), the function it gives back, and whether the walk is inside that one. */
        let deep = 0;
        let given: unknown = null;
        let inGiven = false;
        /** `fn`'s own function, which is not counted as made inside itself. */
        let own: unknown = null;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const isFunction = (node: any): boolean => node.type === "ArrowFunctionExpression" || node.type === "FunctionExpression" || node.type === "FunctionDeclaration";
        const fn = within.fn;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        walk(parseSync("things.mjs", code).program as any, {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          enter(node: any) {
            if (node.type === "VariableDeclarator" && node.id?.name === fn && node.init?.body?.type === "BlockStatement") {
              inside++;
              counted++;
              own = node.init;
              ms.appendRight(node.init.body.start + 1, "globalThis.__tableAlloc.calls++;");
              return;
            }
            // A function written without a body of its own (`=> what it gives back`): its calls are counted around what it gives back.
            if (node.type === "VariableDeclarator" && node.id?.name === fn && node.init?.type === "ArrowFunctionExpression" && node.init.body?.type !== "BlockStatement") {
              inside++;
              counted++;
              ms.prependLeft(node.init.body.start, "(globalThis.__tableAlloc.calls++,(");
              ms.appendRight(node.init.body.end, "))");
              return;
            }
            if (inside === 0) return;
            if (within.given) {
              if (deep === 1 && node.type === "ReturnStatement" && node.argument?.type === "ArrowFunctionExpression" && node.argument.body?.type === "BlockStatement") {
                given = node.argument;
                inGiven = true;
                givens++;
                ms.overwrite(node.start, node.argument.start, `const ${within.given} = `);
                ms.appendRight(node.argument.end, `; return ${within.given}`);
                ms.appendRight(node.argument.body.start + 1, "globalThis.__tableAlloc.inner++;");
              }
              if (isFunction(node)) deep++;
              if (!inGiven) return;
            }
            const wrap = (what: keyof Tally) => {
              ms.prependLeft(node.start, `(globalThis.__tableAlloc.${what}++,(`);
              ms.appendRight(node.end, "))");
            };
            if (node.type === "ArrayExpression" && node.elements.length === 0) wrap("empty");
            else if (node.type === "ArrayExpression") wrap("arrays");
            else if (node.type === "ObjectExpression" || node.type === "NewExpression") wrap("objects");
            else if (node.type === "CallExpression" && node.callee?.type === "MemberExpression" && !node.callee.computed && node.callee.property?.name === "push") wrap("pushes");
            else if (within.asks && node.type === "CallExpression" && node.callee?.type === "Identifier" && node.callee.name === within.asks) wrap("asks");
            else if (within.closures && node !== own && (node.type === "ArrowFunctionExpression" || node.type === "FunctionExpression")) wrap("objects");
            if (within.walks && node.type === "ForOfStatement") {
              ms.prependLeft(node.right.start, "(globalThis.__tableAlloc.walks++,(");
              ms.appendRight(node.right.end, "))");
            }
            if (within.walks && !within.given && (node.type === "ArrowFunctionExpression" || node.type === "FunctionExpression") && node.body?.type === "BlockStatement") ms.appendRight(node.body.start + 1, "globalThis.__tableAlloc.inner++;");
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          leave(node: any) {
            if (within.given && inside > 0) {
              if (isFunction(node)) deep--;
              if (node === given) inGiven = false;
            }
            if (node.type === "VariableDeclarator" && node.id?.name === fn && (node.init?.body?.type === "BlockStatement" || (node.init?.type === "ArrowFunctionExpression" && node.init.body))) inside--;
          },
        });
        return { contents: ms.toString(), loader: "js" };
      });
    },
  };
  // A file the page takes by Vite's `?url` (the shop's two faces of type, src/shop/type.ts, on the join) is no
  // code: here it is its own path as a string, as Vite gives its address, and nothing of it is read. Without
  // this the bundle is not made on a tree that holds such a file and the row measures nothing (the joiner,
  // 10:23 PM MT, Dec 6, 2026, on f2f4d8d8: "No loader is configured for \".ttf\" files").
  const urls = {
    name: "files taken by ?url are their paths",
    setup(build: { onResolve: (o: { filter: RegExp }, f: (a: { path: string; resolveDir: string }) => { path: string; namespace: string }) => void; onLoad: (o: { filter: RegExp; namespace: string }, f: (a: { path: string }) => { contents: string; loader: "js" }) => void }) {
      build.onResolve({ filter: /\?url$/ }, (a) => ({ path: path.resolve(a.resolveDir, a.path.replace(/\?url$/, "")), namespace: "url-path" }));
      build.onLoad({ filter: /.*/, namespace: "url-path" }, (a) => ({ contents: `export default ${JSON.stringify(a.path)};`, loader: "js" }));
    },
  };
  // The bundle's way in: the night, and the warm pass's calls to make again (warm.ts), out of the same one file.
  const entry = path.join(dir, "entry.ts");
  fs.writeFileSync(entry, `export { startNight } from ${JSON.stringify(path.join(root, "src/capture/worldtake.ts"))};\nexport { warmCallsAgain } from ${JSON.stringify(path.join(root, "src/scenes/table/warm.ts"))};\n`);
  await esbuild.build({ entryPoints: [entry], bundle: true, format: "esm", platform: "node", target: "es2022", outfile: file, logLevel: "silent", plugins: [urls, count] });
  // Loaded by Node itself, not through Vitest's runner (the last row; see the head). A test file's own
  // `import()` goes through the runner, which makes the 5 MB file over and keeps it; a file Node's `require`
  // loads has Node's own `import()`.
  const loader = path.join(dir, "load.cjs");
  fs.writeFileSync(loader, "module.exports = (at) => import(at);\n");
  const made = (await (req(loader) as (at: string) => Promise<unknown>)(pathToFileURL(file).href)) as Made;
  loaded++;
  return { startNight: made.startNight, warmCallsAgain: made.warmCallsAgain, counted, givens, file, remove: () => fs.rmSync(dir, { recursive: true, force: true }) };
};

describe("what changedSince makes on a tick (things.ts; the lead's B2023, 4)", () => {
  it(`night.first of seed ${SEED}, while the night is made: ${WARM} runs, and Math.hypot makes 0 bytes under it`, async () => {
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0 };
    const b = await bundled();
    const session = new inspector.Session();
    session.connect();
    const post = <T>(method: string, params?: object): Promise<T> => new Promise((done, fail) => session.post(method, params, (err, got) => (err ? fail(err) : done(got as T))));
    try {
      await post("HeapProfiler.enable");
      await post("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const { profile } = await post<{ profile: { head: HeapNode } }>("HeapProfiler.stopSampling");
      let all = 0;
      let warm = 0;
      let hypotAll = 0;
      let hypotWarm = 0;
      const sum = (n: HeapNode, under: boolean) => {
        const here = under || (n.callFrame.functionName === WARM && n.callFrame.url.endsWith(path.basename(b.file)));
        const hypot = n.callFrame.functionName === "hypot" && n.callFrame.url === "";
        all += n.selfSize;
        if (here) warm += n.selfSize;
        if (hypot) hypotAll += n.selfSize;
        if (hypot && here) hypotWarm += n.selfSize;
        for (const c of n.children ?? []) sum(c, here);
      };
      sum(profile.head, false);
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      console.log(`MEASURED night.first, seed ${SEED}, while the night is made: by V8's sampling ${mb(all)} MB in all, ${mb(warm)} MB under ${WARM}, ${mb(hypotWarm)} MB of those in Math.hypot (${hypotWarm} bytes); Math.hypot in the whole making ${mb(hypotAll)} MB. Headset: UNKNOWN.`);
      expect(warm, `bytes made under ${WARM} while the night is made (the pass runs; the count counts)`).toBeGreaterThan(0);
      expect(hypotWarm, `bytes Math.hypot made under ${WARM}`).toBe(0);
    } finally {
      session.disconnect();
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, ${TICKS} ticks: changedSince is called, makes 0 arrays, 0 objects and 0 pushes, and under ${MB_BAR} MB; ${REST} makes under ${REST_BAR} MB`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled();
    const session = new inspector.Session();
    session.connect();
    const post = <T>(method: string, params?: object): Promise<T> => new Promise((done, fail) => session.post(method, params, (err, got) => (err ? fail(err) : done(got as T))));
    try {
      expect(b.counted, `functions named ${FN} found in things.ts`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      tally.calls = tally.arrays = tally.objects = tally.pushes = 0;
      await post("HeapProfiler.enable");
      await post("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      night.engine.step(TICKS);
      const { profile } = await post<{ profile: { head: HeapNode } }>("HeapProfiler.stopSampling");
      let all = 0;
      let own = 0;
      let rest = 0;
      const sum = (n: HeapNode) => {
        all += n.selfSize;
        if (n.callFrame.functionName === FN && n.callFrame.url.endsWith(path.basename(b.file))) own += n.selfSize;
        if (n.callFrame.functionName === REST && n.callFrame.url.endsWith(path.basename(b.file))) rest += n.selfSize;
        for (const c of n.children ?? []) sum(c);
      };
      sum(profile.head);
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      console.log(`MEASURED night.first, seed ${SEED}, ${TICKS} ticks (silent lengths, captions off; the counters in ${FN} are in the code while the MB are read): ${FN} called ${tally.calls} times; it made ${tally.arrays + tally.empty} arrays, ${tally.objects} objects, ${tally.pushes} pushes; by V8's sampling the night made ${mb(all)} MB, ${mb(own)} MB of them in ${FN} and ${mb(rest)} MB in ${REST}. Headset: UNKNOWN.`);
      expect(tally.calls, `calls of ${FN} in ${TICKS} ticks (the count counts)`).toBeGreaterThanOrEqual(TICKS);
      expect({ arrays: tally.arrays + tally.empty, objects: tally.objects, pushes: tally.pushes }, `what ${FN} made in ${TICKS} ticks`).toEqual({ arrays: 0, objects: 0, pushes: 0 });
      expect(own / (1024 * 1024), `MB made in ${FN} in ${TICKS} ticks, by V8's sampling`).toBeLessThan(MB_BAR);
      expect(rest / (1024 * 1024), `MB made in ${REST} in ${TICKS} ticks, by V8's sampling`).toBeLessThan(REST_BAR);
    } finally {
      session.disconnect();
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: ${RINGS} makes at most ${EMPTY_A_CALL} empty lists a call, and under ${RINGS_BAR} MB in its own frame`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(IN_RINGS);
    const session = new inspector.Session();
    session.connect();
    const post = <T>(method: string, params?: object): Promise<T> => new Promise((done, fail) => session.post(method, params, (err, got) => (err ? fail(err) : done(got as T))));
    try {
      expect(b.counted, `functions named ${RINGS} found in letgo.ts`).toBe(1);
      // The night's making runs the set-up's own passes (warmFreePlace); what is read is one pass after them.
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = 0;
      await post("HeapProfiler.enable");
      await post("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      const from = performance.now();
      const asked = again();
      const ms = performance.now() - from;
      const { profile } = await post<{ profile: { head: HeapNode } }>("HeapProfiler.stopSampling");
      let all = 0;
      let own = 0;
      const sum = (n: HeapNode) => {
        all += n.selfSize;
        if (n.callFrame.functionName === RINGS && n.callFrame.url.endsWith(path.basename(b.file))) own += n.selfSize;
        for (const c of n.children ?? []) sum(c);
      };
      sum(profile.head);
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up (the counters in ${RINGS} are in the code while the MB are read): ${asked} free-place calls in ${ms.toFixed(0)} ms, ${RINGS} called ${tally.calls} times; it made ${tally.empty} empty lists (${(tally.empty / Math.max(1, tally.calls)).toFixed(1)} a call); by V8's sampling the pass made ${mb(all)} MB, ${mb(own)} MB of them in ${RINGS}'s own frame. Headset: UNKNOWN.`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(tally.calls, `calls of ${RINGS} in the pass (the count counts)`).toBeGreaterThanOrEqual(asked);
      expect(tally.empty, `empty lists made in ${RINGS} over ${tally.calls} calls (at most ${EMPTY_A_CALL} a call, none for a ring)`).toBeLessThanOrEqual(EMPTY_A_CALL * tally.calls);
      expect(own / (1024 * 1024), `MB made in ${RINGS}'s own frame in the pass, by V8's sampling`).toBeLessThan(RINGS_BAR);
    } finally {
      session.disconnect();
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: ${FOOT} makes at most ${FOOT_A_CALL} lists with something in them a call, and under ${FOOT_BAR} MB in its own frame and in the walks it starts`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(IN_FOOT);
    const session = new inspector.Session();
    session.connect();
    const post = <T>(method: string, params?: object): Promise<T> => new Promise((done, fail) => session.post(method, params, (err, got) => (err ? fail(err) : done(got as T))));
    try {
      expect(b.counted, `functions named ${FOOT} found in landing.ts`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = 0;
      await post("HeapProfiler.enable");
      await post("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      const asked = again();
      const { profile } = await post<{ profile: { head: HeapNode } }>("HeapProfiler.stopSampling");
      let all = 0;
      let own = 0;
      let walks = 0;
      // `next` is V8's own step of a walk (`for ... of`, or a list taken apart by name); it is counted to the function that starts it.
      const sum = (n: HeapNode, inFoot: boolean) => {
        const foot = n.callFrame.functionName === FOOT && n.callFrame.url.endsWith(path.basename(b.file));
        all += n.selfSize;
        if (foot) own += n.selfSize;
        if (inFoot && n.callFrame.functionName === "next" && n.callFrame.url === "") walks += n.selfSize;
        for (const c of n.children ?? []) sum(c, foot);
      };
      sum(profile.head, false);
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up (the counters in ${FOOT} are in the code while the MB are read): ${asked} free-place calls, ${FOOT} called ${tally.calls} times; it made ${tally.arrays} lists with something in them (${(tally.arrays / Math.max(1, tally.calls)).toFixed(1)} a call) and ${tally.empty} empty; by V8's sampling the pass made ${mb(all)} MB, ${mb(own)} MB of them in ${FOOT}'s own frame and ${mb(walks)} MB in the walks it starts. Headset: UNKNOWN.`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(tally.calls, `calls of ${FOOT} in the pass (the count counts)`).toBeGreaterThanOrEqual(asked);
      expect(tally.arrays, `lists with something in them made in ${FOOT} over ${tally.calls} calls (at most ${FOOT_A_CALL} a call)`).toBeLessThanOrEqual(FOOT_A_CALL * tally.calls);
      expect((own + walks) / (1024 * 1024), `MB made in ${FOOT}'s own frame and the walks it starts in the pass, by V8's sampling`).toBeLessThan(FOOT_BAR);
    } finally {
      session.disconnect();
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: the frames a number of hyp2 comes back in (${BOXED.join(", ")}) make under ${BOXED_BAR} MB`, async () => {
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0 };
    const b = await bundled();
    const session = new inspector.Session();
    session.connect();
    const post = <T>(method: string, params?: object): Promise<T> => new Promise((done, fail) => session.post(method, params, (err, got) => (err ? fail(err) : done(got as T))));
    try {
      // The names are the bundle's own: a frame that is not found under its name would read 0 MB and pass.
      const text = fs.readFileSync(b.file, "utf8");
      const named = BOXED.filter((name) => text.includes(`\n    ${name} = (`));
      expect(named, "the frames' functions, found under their names in the bundle").toEqual([...BOXED]);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      await post("HeapProfiler.enable");
      await post("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      const asked = again();
      const { profile } = await post<{ profile: { head: HeapNode } }>("HeapProfiler.stopSampling");
      let all = 0;
      const own = new Map<string, number>(BOXED.map((name) => [name, 0]));
      const sum = (n: HeapNode) => {
        all += n.selfSize;
        const name = n.callFrame.functionName;
        if (own.has(name) && n.callFrame.url.endsWith(path.basename(b.file))) own.set(name, own.get(name)! + n.selfSize);
        for (const c of n.children ?? []) sum(c);
      };
      sum(profile.head);
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      const boxed = [...own.values()].reduce((x, y) => x + y, 0);
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up: ${asked} free-place calls; the frames a number of hyp2 comes back in made ${mb(boxed)} MB (${BOXED.map((name) => `${name} ${mb(own.get(name)!)}`).join(", ")}), by V8's sampling (the bar: under ${BOXED_BAR} MB); the pass made ${mb(all)} MB in all (Headset: UNKNOWN)`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(boxed / (1024 * 1024), `MB made in the frames ${BOXED.join(", ")} in the pass, by V8's sampling`).toBeLessThan(BOXED_BAR);
    } finally {
      session.disconnect();
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: ${LACK} asks hyp2 at most ${LACK_ASKS_A_CALL} times a call where it is written`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(IN_LACK);
    const session = new inspector.Session();
    session.connect();
    const post = <T>(method: string, params?: object): Promise<T> => new Promise((done, fail) => session.post(method, params, (err, got) => (err ? fail(err) : done(got as T))));
    try {
      expect(b.counted, `functions named ${LACK} found in letgo.ts`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = tally.asks = 0;
      await post("HeapProfiler.enable");
      await post("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      const asked = again();
      const { profile } = await post<{ profile: { head: HeapNode } }>("HeapProfiler.stopSampling");
      let all = 0;
      let own = 0;
      const sum = (n: HeapNode) => {
        all += n.selfSize;
        if (n.callFrame.functionName === LACK && n.callFrame.url.endsWith(path.basename(b.file))) own += n.selfSize;
        for (const c of n.children ?? []) sum(c);
      };
      sum(profile.head);
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up (the counters in ${LACK} are in the code while the MB are read): ${asked} free-place calls, ${LACK} called ${tally.calls} times; where it is written it asked hyp2 ${tally.asks} times (${(tally.asks / Math.max(1, tally.calls)).toFixed(1)} a call; the bar: at most ${LACK_ASKS_A_CALL}) and made ${tally.arrays} lists with something in them; by V8's sampling in Node the pass made ${mb(all)} MB, ${mb(own)} MB of them in ${LACK}'s own frame (printed, not bound: see the head). Headset: UNKNOWN.`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(tally.calls, `calls of ${LACK} in the pass (the count counts)`).toBeGreaterThanOrEqual(asked);
      expect(tally.asks, `askings of hyp2 written in ${LACK} over ${tally.calls} calls (at most ${LACK_ASKS_A_CALL} a call)`).toBeLessThanOrEqual(LACK_ASKS_A_CALL * tally.calls);
    } finally {
      session.disconnect();
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: ${FAR} asks hyp2 0 times where it is written`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(IN_FAR);
    try {
      expect(b.counted, `functions named ${FAR} found in letgo.ts`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = tally.asks = 0;
      const asked = again();
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up: ${asked} free-place calls, ${FAR} called ${tally.calls} times; where it is written it asked hyp2 ${tally.asks} times (the bar: 0) and made ${tally.arrays + tally.empty} lists and ${tally.objects} objects. No MB are read by this row (see the head). Headset: UNKNOWN.`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(tally.calls, `calls of ${FAR} in the pass (the count counts)`).toBeGreaterThanOrEqual(asked);
      expect(tally.asks, `askings of hyp2 written in ${FAR} over ${tally.calls} calls`).toBe(0);
      expect(tally.arrays + tally.empty + tally.objects, `lists and objects written in ${FAR}`).toBe(0);
    } finally {
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: ${LACK} asks footprintOf 0 times for the laid thing's outline`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(IN_LACK_FOOT);
    try {
      expect(b.counted, `functions named ${LACK} found in letgo.ts`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = tally.asks = 0;
      const asked = again();
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up: ${asked} free-place calls, ${LACK} called ${tally.calls} times; it asked footprintOf ${tally.asks} times (the bar: 0). No MB are read by this row (see the head). Headset: UNKNOWN.`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(tally.calls, `calls of ${LACK} in the pass (the count counts)`).toBeGreaterThanOrEqual(asked);
      expect(tally.asks, `askings of footprintOf made in ${LACK} over ${tally.calls} calls`).toBe(0);
    } finally {
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: ${GAP} asks segDist 0 times where it is written`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(IN_GAP_SEG);
    try {
      expect(b.counted, `functions named ${GAP} found in landing.ts`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = tally.asks = 0;
      const asked = again();
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up: ${asked} free-place calls, ${GAP} called ${tally.calls} times; where it is written it asked segDist ${tally.asks} times (the bar: 0) and made ${tally.arrays + tally.empty} lists and ${tally.objects} objects. No MB are read by this row (see the head). Headset: UNKNOWN.`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(tally.calls, `calls of ${GAP} in the pass (the count counts)`).toBeGreaterThanOrEqual(asked);
      expect(tally.asks, `askings of segDist written in ${GAP} over ${tally.calls} calls`).toBe(0);
      expect(tally.arrays + tally.empty + tally.objects, `lists and objects written in ${GAP}`).toBe(0);
    } finally {
      b.remove();
    }
  });

  // The eleventh row's two counts, each in a bundle of its own (the counters name one function asked).
  const shortAsks = async (within: Counted): Promise<{ asked: number; calls: number; asks: number; walks: number; inner: number }> => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0, walks: 0, inner: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(within);
    try {
      expect(b.counted, `functions named ${SHORT} found in letgo.ts`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = tally.asks = tally.walks = tally.inner = 0;
      const asked = again();
      return { asked, calls: tally.calls, asks: tally.asks, walks: tally.walks ?? 0, inner: tally.inner ?? 0 };
    } finally {
      b.remove();
    }
  };

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: what ${SHORT} gives back asks reachOf at most once for each call of ${SHORT}`, async () => {
    const reach = await shortAsks(IN_SHORT_REACH);
    console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up: ${reach.asked} free-place calls, ${SHORT} called ${reach.calls} times; inside it and the function it gives back reachOf was asked ${reach.asks} times (the bar: at most 1 a call of ${SHORT}). No MB are read by this row (see the head). Headset: UNKNOWN.`);
    expect(reach.asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
    expect(reach.calls, `calls of ${SHORT} in the pass (the count counts)`).toBeGreaterThan(0);
    expect(reach.asks, `askings of reachOf inside ${SHORT} over ${reach.calls} calls (at most 1 a call)`).toBeLessThanOrEqual(reach.calls);
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: what ${SHORT} gives back asks groundAt 0 times`, async () => {
    const ground = await shortAsks(IN_SHORT_GROUND);
    console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up: ${ground.asked} free-place calls, ${SHORT} called ${ground.calls} times; inside it and the function it gives back groundAt was asked ${ground.asks} times (the bar: 0). No MB are read by this row (see the head). Headset: UNKNOWN.`);
    expect(ground.asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
    expect(ground.calls, `calls of ${SHORT} in the pass (the count counts)`).toBeGreaterThan(0);
    expect(ground.asks, `askings of groundAt inside ${SHORT} over ${ground.calls} calls`).toBe(0);
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: what ${SHORT} gives back starts no walk with for...of and asks hyp2 at most ${SHORT_HYP_A_PLACE} times a place`, async () => {
    const got = await shortAsks(IN_SHORT_WALKS);
    console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up: ${got.asked} free-place calls, ${SHORT} called ${got.calls} times and the function it gives back ${got.inner} times; inside them ${got.walks} walks were started with for...of (the bar: 0) and hyp2 was asked ${got.asks} times (${(got.asks / Math.max(1, got.inner)).toFixed(1)} a place; the bar: at most ${SHORT_HYP_A_PLACE}). No MB are read by this row (see the head). Headset: UNKNOWN.`);
    expect(got.asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
    expect(got.calls, `calls of ${SHORT} in the pass (the count counts)`).toBeGreaterThan(0);
    expect(got.inner, `calls of the function ${SHORT} gives back (the count counts)`).toBeGreaterThan(got.calls);
    expect(got.walks, `walks started with for...of inside ${SHORT} and the function it gives back`).toBe(0);
    expect(got.asks, `askings of hyp2 inside ${SHORT} and the function it gives back over ${got.inner} places`).toBeLessThanOrEqual(SHORT_HYP_A_PLACE * got.inner);
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: ${HULL} writes no list and no push, and makes under ${HULL_BAR} MB in its own frame and in all it starts`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(IN_HULL);
    const session = new inspector.Session();
    session.connect();
    const post = <T>(method: string, params?: object): Promise<T> => new Promise((done, fail) => session.post(method, params, (err, got) => (err ? fail(err) : done(got as T))));
    try {
      expect(b.counted, `functions named ${HULL} found in landing.ts`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = 0;
      await post("HeapProfiler.enable");
      await post("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      const asked = again();
      const { profile } = await post<{ profile: { head: HeapNode } }>("HeapProfiler.stopSampling");
      let all = 0;
      let own = 0;
      let started = 0;
      let sorts = 0;
      // All that hullOf starts is every frame under its own: V8's `sort` and the function that tells it which of two points comes first, among them.
      const sum = (n: HeapNode, under: boolean) => {
        const hull = n.callFrame.functionName === HULL && n.callFrame.url.endsWith(path.basename(b.file));
        all += n.selfSize;
        if (hull) own += n.selfSize;
        else if (under) started += n.selfSize;
        if (under && !hull && n.callFrame.functionName === "sort" && n.callFrame.url === "") sorts += n.selfSize;
        for (const c of n.children ?? []) sum(c, under || hull);
      };
      sum(profile.head, false);
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up (the counters in ${HULL} are in the code while the MB are read): ${asked} free-place calls, ${HULL} called ${tally.calls} times; where it is written it made ${tally.arrays} lists with something in them, ${tally.empty} empty lists, ${tally.objects} objects and ${tally.pushes} pushes; by V8's sampling the pass made ${mb(all)} MB, ${mb(own)} MB of them in ${HULL}'s own frame and ${mb(started)} MB in all it starts (${mb(sorts)} MB of those in V8's sort). Headset: UNKNOWN.`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(tally.calls, `calls of ${HULL} in the pass (the count counts)`).toBeGreaterThanOrEqual(asked);
      expect(tally.arrays + tally.empty, `lists written in ${HULL} over ${tally.calls} calls`).toBe(0);
      expect(tally.pushes, `pushes written in ${HULL} over ${tally.calls} calls`).toBe(0);
      expect((own + started) / (1024 * 1024), `MB made in ${HULL}'s own frame and in all it starts in the pass, by V8's sampling`).toBeLessThan(HULL_BAR);
    } finally {
      session.disconnect();
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: ${STANDING} makes at most ${STANDING_OBJECTS_A_CALL} objects a call, none for a thing it reads, and under ${STANDING_BAR} MB in its own frame`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(IN_STANDING);
    const session = new inspector.Session();
    session.connect();
    const post = <T>(method: string, params?: object): Promise<T> => new Promise((done, fail) => session.post(method, params, (err, got) => (err ? fail(err) : done(got as T))));
    try {
      expect(b.counted, `functions named ${STANDING} found in letgo.ts`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = 0;
      await post("HeapProfiler.enable");
      await post("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      const asked = again();
      const { profile } = await post<{ profile: { head: HeapNode } }>("HeapProfiler.stopSampling");
      let all = 0;
      let own = 0;
      const sum = (n: HeapNode) => {
        all += n.selfSize;
        if (n.callFrame.functionName === STANDING && n.callFrame.url.endsWith(path.basename(b.file))) own += n.selfSize;
        for (const c of n.children ?? []) sum(c);
      };
      sum(profile.head);
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up (the counters in ${STANDING} are in the code while the MB are read): ${asked} free-place calls, ${STANDING} called ${tally.calls} times; where it is written it made ${tally.objects} objects (${(tally.objects / Math.max(1, tally.calls)).toFixed(1)} a call), ${tally.empty} empty lists, ${tally.arrays} lists with something in them, and pushed ${tally.pushes} times (${(tally.pushes / Math.max(1, tally.calls)).toFixed(1)} a call); in its own frame ${mb(own)} MB of ${mb(all)} MB in all (V8's sampling, every 4096 bytes). Headset: UNKNOWN.`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(tally.calls, `calls of ${STANDING} in the pass (the count counts)`).toBeGreaterThanOrEqual(asked);
      expect(tally.objects, `objects made in ${STANDING} over ${tally.calls} calls (at most ${STANDING_OBJECTS_A_CALL} a call, none for a thing it reads)`).toBeLessThanOrEqual(STANDING_OBJECTS_A_CALL * tally.calls);
      expect(own / (1024 * 1024), `MB made in ${STANDING}'s own frame in the pass, by V8's sampling`).toBeLessThan(STANDING_BAR);
    } finally {
      session.disconnect();
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: ${BLOCKERS} asks ${BLOCKER} for no fixed place (under ${FIXED_PLACES} askings a call), and ${BLOCKER} makes under ${BLOCKER_BAR} MB under it`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(IN_BLOCKERS);
    const session = new inspector.Session();
    session.connect();
    const post = <T>(method: string, params?: object): Promise<T> => new Promise((done, fail) => session.post(method, params, (err, got) => (err ? fail(err) : done(got as T))));
    try {
      expect(b.counted, `functions named ${BLOCKERS} found in landing.ts`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = tally.asks = 0;
      await post("HeapProfiler.enable");
      await post("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      const asked = again();
      const { profile } = await post<{ profile: { head: HeapNode } }>("HeapProfiler.stopSampling");
      let all = 0;
      let own = 0;
      let made = 0;
      // What blocker makes under blockersOf: blocker's own frame where blockersOf's frame is the one that asked it.
      const sum = (n: HeapNode, asker: boolean) => {
        const mine = n.callFrame.url.endsWith(path.basename(b.file));
        all += n.selfSize;
        if (mine && n.callFrame.functionName === BLOCKERS) own += n.selfSize;
        if (mine && asker && n.callFrame.functionName === BLOCKER) made += n.selfSize;
        for (const c of n.children ?? []) sum(c, mine && n.callFrame.functionName === BLOCKERS);
      };
      sum(profile.head, false);
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up (the counters in ${BLOCKERS} are in the code while the MB are read): ${asked} free-place calls, ${BLOCKERS} called ${tally.calls} times; where it is written it asked ${BLOCKER} ${tally.asks} times (${(tally.asks / Math.max(1, tally.calls)).toFixed(1)} a call), made ${tally.objects} objects, ${tally.empty} empty lists, ${tally.arrays} lists with something in them, and pushed ${tally.pushes} times; ${BLOCKER} made ${mb(made)} MB in its own frame under it, and ${BLOCKERS} ${mb(own)} MB in its own, of ${mb(all)} MB in all (V8's sampling, every 4096 bytes). Headset: UNKNOWN.`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(tally.calls, `calls of ${BLOCKERS} in the pass (the count counts)`).toBeGreaterThan(0);
      expect(tally.asks, `askings of ${BLOCKER} written in ${BLOCKERS} over ${tally.calls} calls (under ${FIXED_PLACES} a call: none for a fixed place)`).toBeLessThanOrEqual(BLOCKER_ASKS_A_CALL * tally.calls);
      expect(made / (1024 * 1024), `MB made in ${BLOCKER}'s own frame under ${BLOCKERS} in the pass, by V8's sampling`).toBeLessThan(BLOCKER_BAR);
    } finally {
      session.disconnect();
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: ${LAID} makes no object and no list at a place where it is written, and under ${LAID_BAR} MB in its own frame`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(IN_LAID);
    const session = new inspector.Session();
    session.connect();
    const post = <T>(method: string, params?: object): Promise<T> => new Promise((done, fail) => session.post(method, params, (err, got) => (err ? fail(err) : done(got as T))));
    try {
      expect(b.counted, `functions named ${LAID} found in queries.ts (the one for any thing but the fan)`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = 0;
      await post("HeapProfiler.enable");
      await post("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      const asked = again();
      const { profile } = await post<{ profile: { head: HeapNode } }>("HeapProfiler.stopSampling");
      let all = 0;
      let own = 0;
      const sum = (n: HeapNode) => {
        all += n.selfSize;
        if (n.callFrame.functionName === LAID && n.callFrame.url.endsWith(path.basename(b.file))) own += n.selfSize;
        for (const c of n.children ?? []) sum(c);
      };
      sum(profile.head);
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up (the counters in ${LAID} are in the code while the MB are read): ${asked} free-place calls, ${LAID} called ${tally.calls} times; where it is written it made ${tally.objects} objects (${(tally.objects / Math.max(1, tally.calls)).toFixed(1)} a call), ${tally.empty} empty lists and ${tally.arrays} lists with something in them (${(tally.arrays / Math.max(1, tally.calls)).toFixed(1)} a call); in its own frame ${mb(own)} MB of ${mb(all)} MB in all (V8's sampling, every 4096 bytes). Headset: UNKNOWN.`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(tally.calls, `calls of ${LAID} in the pass (the count counts)`).toBeGreaterThanOrEqual(asked);
      expect(tally.objects, `objects made in ${LAID} over ${tally.calls} calls`).toBe(0);
      expect(tally.arrays + tally.empty, `lists made in ${LAID} over ${tally.calls} calls`).toBe(0);
      expect(own / (1024 * 1024), `MB made in ${LAID}'s own frame in the pass, by V8's sampling`).toBeLessThan(LAID_BAR);
    } finally {
      session.disconnect();
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: ${LACK} makes no list and starts no walk with for...of at a place, and makes under ${LACK_BAR} MB in its own frame`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0, walks: 0, inner: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(IN_LACK_LISTS);
    const session = new inspector.Session();
    session.connect();
    const post = <T>(method: string, params?: object): Promise<T> => new Promise((done, fail) => session.post(method, params, (err, got) => (err ? fail(err) : done(got as T))));
    try {
      expect(b.counted, `functions named ${LACK} found in letgo.ts`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = tally.walks = tally.inner = 0;
      await post("HeapProfiler.enable");
      await post("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      const asked = again();
      const { profile } = await post<{ profile: { head: HeapNode } }>("HeapProfiler.stopSampling");
      let all = 0;
      let own = 0;
      const sum = (n: HeapNode) => {
        all += n.selfSize;
        if (n.callFrame.functionName === LACK && n.callFrame.url.endsWith(path.basename(b.file))) own += n.selfSize;
        for (const c of n.children ?? []) sum(c);
      };
      sum(profile.head);
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      const walks = tally.walks ?? 0;
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up (the counters in ${LACK} are in the code while the MB are read): ${asked} free-place calls, ${LACK} called ${tally.calls} times; where it is written it made ${tally.arrays} lists with something in them (${(tally.arrays / Math.max(1, tally.calls)).toFixed(1)} a call), ${tally.empty} empty lists and ${tally.objects} objects, and started ${walks} walks with for...of (${(walks / Math.max(1, tally.calls)).toFixed(1)} a call); in its own frame ${mb(own)} MB of ${mb(all)} MB in all (V8's sampling, every 4096 bytes). Headset: UNKNOWN.`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(tally.calls, `calls of ${LACK} in the pass (the count counts)`).toBeGreaterThanOrEqual(asked);
      expect(tally.arrays + tally.empty + tally.objects, `lists and objects made in ${LACK} over ${tally.calls} calls`).toBe(0);
      expect(walks, `walks started with for...of in ${LACK} over ${tally.calls} calls`).toBe(0);
      expect(own / (1024 * 1024), `MB made in ${LACK}'s own frame in the pass, by V8's sampling`).toBeLessThan(LACK_BAR);
    } finally {
      session.disconnect();
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: the function ${SHORT} gives back makes no list at a place, asks hyp2 at most ${PLACE_RULE_HYP_A_PLACE} times a place, and makes under ${PLACE_RULE_BAR} MB in its own frame and hyp2's under it`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0, walks: 0, inner: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(IN_PLACE_RULE);
    const session = new inspector.Session();
    session.connect();
    const post = <T>(method: string, params?: object): Promise<T> => new Promise((done, fail) => session.post(method, params, (err, got) => (err ? fail(err) : done(got as T))));
    try {
      expect(b.counted, `functions named ${SHORT} found in letgo.ts`).toBe(1);
      expect(b.givens, `functions ${SHORT} gives back, found where it is written`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = tally.asks = tally.walks = tally.inner = 0;
      await post("HeapProfiler.enable");
      await post("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      const asked = again();
      const { profile } = await post<{ profile: { head: HeapNode } }>("HeapProfiler.stopSampling");
      let all = 0;
      let own = 0;
      let hyp = 0;
      const sum = (n: HeapNode, inRule: boolean) => {
        const here = n.callFrame.url.endsWith(path.basename(b.file));
        const rule = here && n.callFrame.functionName === PLACE_RULE;
        all += n.selfSize;
        if (rule) own += n.selfSize;
        else if (inRule && here && n.callFrame.functionName === "hyp2") hyp += n.selfSize;
        for (const c of n.children ?? []) sum(c, rule);
      };
      sum(profile.head, false);
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      const places = tally.inner ?? 0;
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up (the counters in the function ${SHORT} gives back are in the code while the MB are read): ${asked} free-place calls, ${SHORT} called ${tally.calls} times and the function it gives back ${places} times; where that one is written it made ${tally.arrays} lists with something in them (${(tally.arrays / Math.max(1, places)).toFixed(1)} a place), ${tally.empty} empty lists and ${tally.objects} objects, and asked hyp2 ${tally.asks} times (${(tally.asks / Math.max(1, places)).toFixed(1)} a place; the bar: at most ${PLACE_RULE_HYP_A_PLACE}); by V8's sampling in Node the pass made ${mb(all)} MB, ${mb(own)} MB of them in its own frame and ${mb(hyp)} MB in hyp2's under it, ${mb(own + hyp)} MB the two (the bar: under ${PLACE_RULE_BAR}). Headset: UNKNOWN.`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(places, `calls of the function ${SHORT} gives back (the count counts)`).toBeGreaterThan(tally.calls);
      expect(tally.arrays + tally.empty + tally.objects, `lists and objects made in the function ${SHORT} gives back over ${places} places`).toBe(0);
      expect(tally.asks, `askings of hyp2 in the function ${SHORT} gives back over ${places} places`).toBeLessThanOrEqual(PLACE_RULE_HYP_A_PLACE * places);
      expect((own + hyp) / (1024 * 1024), `MB made in the own frame of the function ${SHORT} gives back and in hyp2's under it in the pass, by V8's sampling`).toBeLessThan(PLACE_RULE_BAR);
    } finally {
      session.disconnect();
      b.remove();
    }
  });

  it(`night.first of seed ${SEED}, the warm pass's calls made again after the set-up: ${BLOCKERS} makes at most ${BLOCKERS_MADE_A_CALL} lists and objects a call where it is written, starts no walk with for...of, and makes under ${BLOCKERS_BAR} MB in its own frame`, async () => {
    const tally: Tally = { calls: 0, arrays: 0, objects: 0, pushes: 0, empty: 0, asks: 0, walks: 0, inner: 0 };
    (globalThis as unknown as { __tableAlloc: Tally }).__tableAlloc = tally;
    const b = await bundled(IN_BLOCKERS_MADE);
    const session = new inspector.Session();
    session.connect();
    const post = <T>(method: string, params?: object): Promise<T> => new Promise((done, fail) => session.post(method, params, (err, got) => (err ? fail(err) : done(got as T))));
    try {
      expect(b.counted, `functions named ${BLOCKERS} found in landing.ts`).toBe(1);
      const night = b.startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
      const again = b.warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
      tally.calls = tally.arrays = tally.objects = tally.pushes = tally.empty = tally.asks = tally.walks = tally.inner = 0;
      await post("HeapProfiler.enable");
      await post("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      const asked = again();
      const { profile } = await post<{ profile: { head: HeapNode } }>("HeapProfiler.stopSampling");
      let all = 0;
      let own = 0;
      const sum = (n: HeapNode) => {
        all += n.selfSize;
        if (n.callFrame.functionName === BLOCKERS && n.callFrame.url.endsWith(path.basename(b.file))) own += n.selfSize;
        for (const c of n.children ?? []) sum(c);
      };
      sum(profile.head);
      const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(2);
      const walks = tally.walks ?? 0;
      const made = tally.arrays + tally.empty + tally.objects;
      console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again after the set-up (the counters in ${BLOCKERS} are in the code while the MB are read): ${asked} free-place calls, ${BLOCKERS} called ${tally.calls} times; where it is written it made ${tally.arrays} lists with something in them, ${tally.empty} empty lists and ${tally.objects} objects (a function written there counts as one each time it is made), ${made} in all (${(made / Math.max(1, tally.calls)).toFixed(1)} a call; the bar: at most ${BLOCKERS_MADE_A_CALL}), pushed ${tally.pushes} times, and started ${walks} walks with for...of (${(walks / Math.max(1, tally.calls)).toFixed(1)} a call; the bar: 0); by V8's sampling in Node the pass made ${mb(all)} MB, ${mb(own)} MB of them in ${BLOCKERS}'s own frame (the bar: under ${BLOCKERS_BAR}). Headset: UNKNOWN.`);
      expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
      expect(tally.calls, `calls of ${BLOCKERS} in the pass (the count counts)`).toBeGreaterThan(0);
      expect(made, `lists and objects made in ${BLOCKERS} over ${tally.calls} calls`).toBeLessThanOrEqual(BLOCKERS_MADE_A_CALL * tally.calls);
      expect(walks, `walks started with for...of in ${BLOCKERS} over ${tally.calls} calls`).toBe(0);
      expect(own / (1024 * 1024), `MB made in ${BLOCKERS}'s own frame in the pass, by V8's sampling`).toBeLessThan(BLOCKERS_BAR);
    } finally {
      session.disconnect();
      b.remove();
    }
  });

  /**
   * The night's start and one pass of the warm calls in a process of its own, with the engine's trace on: what
   * it printed. Run once in this worker for the rows that read it (the twentieth and the twenty-first).
   */
  let traced: Promise<{ status: number | null; stdout: string; stderr: string }> | null = null;
  const tracedPass = (): Promise<{ status: number | null; stdout: string; stderr: string }> => (traced ??= (async () => {
    const esbuild = req("esbuild");
    const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vrpoker-table-trace-"));
    try {
      const urls = {
        name: "files taken by ?url are their paths",
        setup(build: { onResolve: (o: { filter: RegExp }, f: (a: { path: string; resolveDir: string }) => { path: string; namespace: string }) => void; onLoad: (o: { filter: RegExp; namespace: string }, f: (a: { path: string }) => { contents: string; loader: string }) => void }) {
          build.onResolve({ filter: /\?url$/ }, (a) => ({ path: path.resolve(a.resolveDir, a.path.replace(/\?url$/, "")), namespace: "url-path" }));
          build.onLoad({ filter: /.*/, namespace: "url-path" }, (a) => ({ contents: `export default ${JSON.stringify(a.path)};`, loader: "js" }));
        },
      };
      const entry = path.join(dir, "entry.ts");
      fs.writeFileSync(entry, `export { startNight } from ${JSON.stringify(path.join(root, "src/capture/worldtake.ts"))};\nexport { warmCallsAgain } from ${JSON.stringify(path.join(root, "src/scenes/table/warm.ts"))};\n`);
      await esbuild.build({ entryPoints: [entry], bundle: true, format: "esm", platform: "node", target: "es2022", outfile: path.join(dir, "night.mjs"), logLevel: "silent", plugins: [urls] });
      const run = path.join(dir, "run.mjs");
      fs.writeFileSync(
        run,
        `import { startNight, warmCallsAgain } from "./night.mjs";\nconst night = startNight({ preset: "night.first", seed: ${SEED}, autoplay: true, mode: "capture" });\nconst again = warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);\nconsole.log("ASKED " + again());\n`,
      );
      const { spawnSync } = await import("node:child_process");
      const got = spawnSync(process.execPath, ["--trace-opt", "--trace-deopt", run], { encoding: "utf8", maxBuffer: 1 << 27 });
      return { status: got.status, stdout: got.stdout, stderr: got.stderr };
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  })());
  /** What the trace says of one function: how often it was made fast, and each time its fast code was thrown away, with the reason. */
  const tracedOf = (stdout: string, fn: string): { made: number; thrown: string[]; asked: number } => {
    const lines = stdout.split("\n");
    const named = (line: string) => line.includes(`<JSFunction ${fn} `);
    const made = lines.filter((line) => named(line) && line.startsWith("[completed optimizing")).length;
    const thrown = lines.filter((line) => named(line) && line.includes("deoptimizing")).map((line) => `${/reason: ([^)]*)\)/.exec(line)?.[1] ?? "?"} at bytecode offset ${/bytecode offset (\d+)/.exec(line)?.[1] ?? "?"}`);
    return { made, thrown, asked: Number(/^ASKED (\d+)$/m.exec(stdout)?.[1] ?? Number.NaN) };
  };

  it(`night.first of seed ${SEED}, from the night's start to the end of one pass of the warm calls, in a process of its own: the engine makes ${LACK} fast and throws that fast code away 0 times`, async () => {
    const got = await tracedPass();
    const { made, thrown, asked } = tracedOf(got.stdout, LACK);
    console.log(`MEASURED night.first, seed ${SEED}, the night's start and one pass of the warm calls in a process of its own, nothing counted in the code, by V8's own trace: ${asked} free-place calls in the pass; ${LACK} made fast ${made} times and its fast code thrown away ${thrown.length} times${thrown.length > 0 ? ` (${thrown.join("; ")})` : ""}. Headset: UNKNOWN.`);
    expect(got.status, `the process ended well: ${got.stderr.slice(0, 400)}`).toBe(0);
    expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
    expect(made, `times the trace says ${LACK} was made fast (the count counts)`).toBeGreaterThanOrEqual(1);
    expect(thrown, `times the engine threw ${LACK}'s fast code away, with its reason`).toEqual([]);
  });

  it(`night.first of seed ${SEED}, the same process and trace: the engine makes ${STANDING} fast and throws that fast code away 0 times`, async () => {
    const got = await tracedPass();
    const { made, thrown, asked } = tracedOf(got.stdout, STANDING);
    console.log(`MEASURED night.first, seed ${SEED}, the night's start and one pass of the warm calls in a process of its own, nothing counted in the code, by V8's own trace: ${asked} free-place calls in the pass; ${STANDING} made fast ${made} times and its fast code thrown away ${thrown.length} times${thrown.length > 0 ? ` (${thrown.join("; ")})` : ""}. Headset: UNKNOWN.`);
    expect(got.status, `the process ended well: ${got.stderr.slice(0, 400)}`).toBe(0);
    expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
    expect(made, `times the trace says ${STANDING} was made fast (the count counts)`).toBeGreaterThanOrEqual(1);
    expect(thrown, `times the engine threw ${STANDING}'s fast code away, with its reason`).toEqual([]);
  });

  it("when the rows above are done, this file's worker holds under half of the heap Node gives it", () => {
    const limit = v8.getHeapStatistics().heap_size_limit;
    const used = process.memoryUsage().heapUsed;
    const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(0);
    console.log(`MEASURED this file's worker when the rows above are done: ${loaded} of the one files loaded, ${mb(used)} MB of heap in use, of ${mb(limit)} MB that Node gives it (the bar: under half, ${mb(limit / 2)} MB). Headset: UNKNOWN.`);
    expect(loaded, "the one files loaded before this row (it reads the whole file; run by itself it reads nothing)").toBe(ROWS_ABOVE);
    expect(used / (1024 * 1024), "MB of heap in use when the rows above are done").toBeLessThan(limit / 2 / (1024 * 1024));
  });
});
