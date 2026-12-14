PAPER.B7910.196: B7910 2 and 4 (i). The one fetch, my own cherry, the one branch cut by plumbing, and W and the spread on paper.
The men's builder. 03:10 PM MT, Dec 14 (TZ=America/Boise date). Forecasts .191 to .195 each pushed first. No start, no checkout, no merge; the working tree is untouched (de06a74e, status 0 lines). It calls nothing MET.

MISSES, MINE, FIRST
- Twice my grep's cap of lines was filled by console lines of other folders before it came to the men (forecasts .192 and .193 say so); the third read, two words alone, answered. No number mailed changes by it.
- CB1 FELL in half: console. stands on more than 20 lines of src/scenes/men/cigarnight.tool.ts, a tool on the base, not the chain's.
- All else stood: CA1 to CA7, CB2, CC1, CC2, CD1, CD2, CE1, CE2, CE3.

THE FETCH (MEASURED). ls-remote agent/whole-game-upper read 07307998. git fetch --no-tags origin agent/whole-game-upper, 3:07:17 to 3:07:19 PM MT, exit 0: 0743e0b4..07307998 into origin/agent/whole-game-upper. It brought 5 loose objects (7,246 to 7,251), 28 KB by git's count. / 1,667 MB before and after.
MY OWN READS (MEASURED by git on my clone). git cherry 07307998 f7018a58: 20 lines, 20 with a plus. Ahead 20, behind 2, merge base 0743e0b4. 0743e0b4 to 07307998: src/main.ts 2 in, 0 out, alone; two commits, a5da067f (Dec 12, 3:08 AM MT) and its merge 07307998 (Z133, Dec 12, 6:26 AM MT). 0743e0b4 to f7018a58: the lead's (c) to the number on all ten files. GUARD: no difference between the lead's B7910 1 and my prints.

THE CUT (MEASURED)
- Branch agent/men-heldpay-not-offered-1, ONE commit 6e1b70524cea692eac11935d1233cc8ba7d900c8, parent 07307998cb2eca1b0b812caa47e09c7a6c1c002a, tree d75711ac996203345041b6401b099e9416f8e2b2. Pushed 3:09 PM MT, read back by ls-remote. Author settings as found.
- Against 07307998 (numstat, in / out): kit/notes/table-payhold.b6759.forecast.md 94 / 0; src/core/world.ts 14 / 0; src/scenes/men/reach.ts 340 / 28; src/scenes/table/handsteps.ts 36 / 2; src/scenes/table/index.ts 68 / 5; src/scenes/table/money.ts 5 / 3; tests/men.heldpush.test.ts 256 / 0; tests/men.padsin.helpers.ts 673 / 0; tests/men.padsin.test.ts 106 / 0; tests/table.payhold.test.ts 153 / 0. Ten files.
- f7018a58 against it (numstat): src/main.ts 2 / 0; src/scenes/men/reach.ts 0 / 8. Two files, nothing else.
- The eight lines taken out of reach.ts, by f7018a58's line numbers, word for word:
    1393:   const saidMore = new Set<string>();
    1407:     // A SCRATCH LINE OF THIS TRIAL (B6886: "print how often more is not 0"), once a held stack; it goes before anything is offered.
    1408:     const said = `${move.thing}|${move.first}|${move.actionSince}`;
    1409:     if (!saidMore.has(said)) {
    1410:       if (saidMore.size > 4096) saidMore.clear();
    1411:       saidMore.add(said);
    1412:       console.log(`HELD MORE ${seat} ${move.thing} since ${move.actionSince}: more ${more} (the slice's late ${full.late}, the giver's ${ownLate})`);
    1413:     }
- Line 1392's remark ("(R2) How many steps later than the giver's a held push's touch is ...") is moreOf's and stays; it now stands straight over moreOf. After the cut the words saidMore, HELD MORE and console. stand 0 times in reach.ts; the file is 1,510 lines (was 1,518); braces, parens and brackets balance by count. NO type check has run on it: that is start one of the forecast that follows.
- What goes with the lines: tests/men.heldpush.test.ts (my scratch row, on the branch as ruled) no longer prints the HELD MORE lines my Dec 12 papers quote ("more 0"); it asks for none of them (no test holds the words).
- The commit's message names the 20 commits by full hash, oldest first: d2aba85b, 7cd7a5a3, 993a2475, e9a41626, 058b0574, 6416aa46, 37c5b713, 6e61bdeb, d4411557, 91075c36, c3fee5c2, eb5f4228, 21dacbc7, a60e5165, 390a080a, c87480d9, 8ccf9448, 8e8ca908, 6f4e741c, f7018a58. Its last line is the trailer, once.

W AND THE SPREAD OUT, ON PAPER ONLY (MEASURED by blame and by a dry check; nothing typed)
- The diff is EMPTY in what runs. W d4411557 put 17 lines into reach.ts and the spread 91075c36 put 31. In f7018a58's file, and so in the cut's, W has 0 lines and the spread has 1: line 1282, a closing brace, which now closes the corner's own block (lines 1279 to 1281 are 8ccf9448's).
- The corner 8ccf9448 (13 in, 57 out) took them out itself: of its 57 lines out, 28 were the spread's, 16 W's, 12 the probe's c87480d9 and 1 R2's.
- Neither commit can be taken out by reversing it: git apply --check -R of each against the cut's tree reads "patch does not apply" (W at 1116, the spread at 1130).
- So "W and the spread fall out" of my PAPER.B7904.179 reads rightly as: they are already out of the file the count read on Dec 12; a line without them is this same blob. Nothing is to be cut for it.
