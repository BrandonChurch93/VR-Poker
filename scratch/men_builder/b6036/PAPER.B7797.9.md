PAPER.B7797.9, the men's builder, 10:30 AM MT, Dec 14. The next FOUND, NOT MENDED of my own papers (PAPER.B7797.6): Donnie's rest names .4 and .5. On paper: no start, no fetch, no line typed, nothing removed. BY FILE, or by python3 on the body files read in place. Forecasts FORECAST.B7797.7 (0859626e) and .8, a widening (27d6ed30), each pushed and read back before its reads. It calls nothing MET; nothing is mended; nothing is chosen.

MISSES, MINE, FIRST
1. My first rg of J2 printed up to 200 characters of each hit under pipeline and tools; that is the hit's line, as forecast, but 30 lines of it were files of the sound's and the table's scratch. Read, not touched (B7435).
2. Two reads not in either forecast: rg for playedFor( in src/scenes/donnie and src/scenes/men (hit lines only), and rg for the eight business names in src/scenes/donnie/character.ts (four hit lines). Nothing written.
3. Forecasts that FELL: K4's count (his character names four businesses of his own, not eight); K5's "a small move" for .2 (his right hand moves 0.26 m in it).
4. Nothing here is drawn or heard: every line is by file.

WHAT THE FILES SAY
- src/scenes/donnie/built/played.ts l.43 to 48, BUSINESS_OF: "fix his hair" names donnie.action.idle-at-the-table.2, "play with his chain" .3, "drum the rail" .4, "eat a peanut" .5. Laid by Dec 8 at the latest (the file's last three commits are Dec 7 and 8).
- Both of his body files hold idle-at-the-table.1, .2, .3 and no .4 or .5 (47 clips each). seconds.json l.5 to 7 the same. Sal's two bodies hold 1 to 6; Vince's two hold 1 to 3 and his played.ts has no BUSINESS_OF. K2 STOOD.
- BUSINESS_OF is read in one place, played.ts l.76 to 79 (playedFor): "if (biz && names.has(biz))". A name the body lacks falls through to PART_OF, where both actions are donnie.action.idle-at-the-table; the puppet has 1 variant of each (src/scenes/sal/puppet/actions.ts l.728 to 750) and the file 3, so l.88 to 94 answers kind UNKNOWN, name donnie.action.idle-at-the-table.1, "number 1 plays". Nothing throws. K1 STOOD.
- So by file "drum the rail" and "eat a peanut" draw idle-at-the-table.1.

WHAT idle-at-the-table.1 DRAWS (rough body, in place, 17 keys)
- Nothing moves in the clip: left wrist, right wrist, both index fingers' last bones, the head bone and the chest bone each move 0.000 m through its 17 keys. What the game lays over it (breath, the head): not in the clip.
- .2 ("fix his hair"): his right wrist moves 0.26 m, up from 0.812 to 1.02 m; his index finger's last bone to 1.073 m. The head bone is at 1.195 m; the wrist comes no nearer it than 0.253 m. A real move of the right hand, toward his head. Whether it is seen to reach his hair: NOT READ (the hair's height is not in the body file).
- .3 ("play with his chain"): his right wrist moves 0.064 m, to z -0.188, away from his middle line; no nearer the chest bone than 0.299 m. By file it does not go to his chain.

WHAT THAT MEETS
- THE DRUM HAS A SOUND AND NO DRAWN HAND. The puppet's "drum the rail" (actions.ts l.728 to 736) has six keys marked "knock", both hands by turns. src/sound/system.ts l.247 plays table.fingertap on each knock (src/sound/PLAYED.md l.48: "plays today": STATED). tests/sound.businessmark.test.ts holds the ticks, places and levels of those six taps. By file, then: six taps sound from his seat while his body draws a clip in which neither hand moves. Drawn: NOT READ. Heard: NOT READ.
- The sound's own note of Dec 8 says it already: pipeline/sound/scratch/look/mend/b4057/things.length.txt l.19 to 24: played.ts names .4, seconds.json holds .1 to .3 only, "the 1.2 s holds only until clip .4 is drawn". K6 STOOD. So this is not new to the house; it is new to my list.
- "eat a peanut" (actions.ts l.738 to 748): the hand to the pocket, a peanut held, the hand to the mouth, the mouth opening five times. By file his body draws the still rest. Whether his mouth opens and whether a peanut is drawn: NOT READ.
- How much of him it is: src/scenes/donnie/character.ts l.22 to 25 gives his businesses and weights: fix his hair 3, play with his chain 3, drum the rail 3, eat a peanut 2. The two with no clip are 5 parts of 11. With .3 that does not go to his chain, 8 of 11 by file.
- Tests of record: none names donnie's .4 or .5 (the hits for .4 and .5 under tests are Sal's). K3 STOOD. tests/men.seconds.test.ts l.13 names "Donnie drum the rail #0" at 17 steps drawn: the length of .1.

WHAT A MEND WOULD TAKE, ON PAPER, NOT CHOSEN
- Two clips made in the body files (a drumming of both hands on the rail with six knocks at the puppet's shares 0.12 to 0.77; a hand to the pocket and to the mouth): a pose, keys and a body file made, in pipeline/blender/donnie, not my folders. B7042's words keep that on paper. With them arms.json, seconds.json, head.json's blob and holds.measured.json would be made again, and the action's length would become the clip's (B520 (2), by tests/men.seconds.test.ts l.8 to 14).
- Or the two names taken out of BUSINESS_OF: 2 lines out of played.ts, and nothing drawn changes. That is a line in a scene's file, changed only by a builder you name (B6419). NOT TYPED.
- Whose it is to mend is yours to rule.

FOUND, NOT MENDED, AS I WORD IT: Donnie's "drum the rail" and "eat a peanut" name clips (.4, .5) that neither of his body files holds; by file both draw the still rest .1; the drum's six taps have no drawn hand under them. "play with his chain" draws .3, in which no hand goes to his chain.

FORECASTS: K1 STOOD. K2 STOOD. K3 STOOD. K4: the fall-back to plain rest STOOD; "two of his eight" FELL (two of his four; 5 parts of 11); "no bar of mine hangs on it" STOOD by file. K5: one variant, six knocks, UNKNOWN and .1 STOOD; .2 not within 0.15 m of the head bone STOOD (0.253), "a small move" FELL (0.26 m); .3 STOOD. K6 STOOD.
PROCESSES, BY NAME: git (ls-remote, hash-object, read-tree, update-index, write-tree, commit-tree, push, log, status), rg, sed, wc, cut, head, df, date; python3 once: the clip names of six body files and the bones of three rest clips, in place, nothing written. No node, vitest, typecheck or build. Written: papers only.
STATE (MEASURED 10:29 AM): checkout de06a74e, git status 0, root 1,680 MB (lowest of this paper); the rest read again below the push.
NOT DONE, BY NAME: anything drawn or heard; the film body's bones in these clips (its names only); Sal's and Vince's businesses against their clips; whether the peanut and the mouth are drawn; where the make sets clips down.
STANDING: nothing named, offered, laid or joined; no bar MET; a read by file or on scratch calls nothing MET; no way and no road chosen; Road M NOT GRANTED; Road P NOT CHOSEN; the sheen NOT CHOSEN; the seven ways on paper; U1 NOT TYPED; T5, T7 and the rail on the held payments NOT MET by name; the words of tests/men.test.ts 418 stay; 47016648 stays the named hash; de06a74e closed and scratch; every scratch hash stays scratch; FOUND, NOT MENDED as worded before, with the one above. Headset: UNKNOWN by name; the emulator is not a headset. Film drawn, an eye that leans, Vince's lean back after his raise, the drawn look of the ride and the landing's sound: NOT READ by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. I sent nothing to any builder, owner, joiner, reader or the clerk.
