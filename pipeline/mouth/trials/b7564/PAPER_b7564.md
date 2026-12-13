# PAPER b7564: five reads by file, zero starts

Written 1:23 AM MT, Dec 13, on the lead's ruling B7564 (7) of 1:20 AM. Root 1934 MB free. Words 3abd59db7; the one reader 05148ec3a, run ONCE, exit 0; its print 76524ff73 (out/files_1.txt, 579 lines, 1 s; the error file empty). No start, no page, no test run, no node, no python.
GUARD: no hash, count or name of B7564 differs from my paper. One line of mine in Report 520, which B7564 (3) took, is set right in section 0.

## 0. Falls and faults, first

- SET RIGHT, mine: Report 520 said tests/table.far.browser.test.ts "STANDS at 81", with its limit lines not read. Read now: its frame's limit (line 103) stands at 81, but its line 131 expects that NO head and NO eyeball casts on rough. With the heads casting on rough (ON or HEADS ALONE, if typed) line 131 would NOT stand. RECKONED, not run.
- (K3) FELL in part: the limits are 6 and 100 as forecast, but 100 is typed in the test (line 103), not read from config.budgets.rough. Expect lines 19, at the high edge of 3 to 20.
- (K6) FELL in part: my drawer of b7552 reads the cull flag of the game's meshes (lines 148, 155) and does not set it on them; but its line 88 sets it false on a mesh of its own that it hangs under the head (made unseen on that line). I had said it sets none.
- HELD: (K1), (K2), (K4) (5 expects in 2 to 8), (K5), (K7) (579 lines in 250 to 750; 1 s; root moved 0 MB).
- Said: the lamp's own numbers (angle, focus, reach, map's px) were NOT printed. The reader's one hit in config/showcase.json (627, "reachM": 0.6) is not shown to be the lamp's.

## 1. (i) src/scenes/sal/built/man.ts 428

- Lines 419 to 432: a walk of root, the group named "sal.built" (400 to 402), after the head is mounted on the body (413). For each mesh: line 427 tests "is skinned OR holds morph shapes (morphTargetInfluences longer than 0)"; line 428 then sets frustumCulled false. Else (429 to 430) the mesh gets its bounding sphere.
- The file names no mesh on those lines. Its own note (414 to 415) says: skinned meshes ("sal_ring, hands, jacket") and "morph-target head meshes" are reached; "rigid meshes (eyes, cigar)" are not.
- Beside my print of b7552: Sal's `head` holds 70 shapes, not skinned, flag FALSE; his eyeballs, cigar and cigar_3 hold the flag TRUE; sal_jacket is skinned, flag FALSE. That is what 427 to 428 give. Trust now 9 in 10 that 428 is the line for Sal's `head`. That mountHead (413) puts the head under root: by its name; its body NOT READ.
- Vince's and Donnie's folders hold the skinned test alone (load.ts 67 and 75, print of b7557). Their heads hold 68 and 57 shapes and are not skinned, so no line there reaches them: the flag stays TRUE.

## 2. (ii) src/world/lights.ts 905 to 915: the lamp's bounds

- 905: cone = liveLampCone(g.lamp). 906: the lamp is three's SpotLight; distance g.lamp.reachM; angle cone.angleDegrees in radians; penumbra cone.softness; decay 2. 908: it casts. 909: the map is g.lamp.shadowMapPx square (1054 to 1055 set it anew to a live px). 910 to 913: bias, normal bias, focus = cone.shadowFocus, radius. 914: near 0.05. 915: far g.lamp.reachM.
- src/world/look.ts 161 to 172: liveLampCone gives liveAngleDegrees, liveSoftness, liveShadowFocus where the look holds them, else angleDegrees, softness, shadowFocus; from look.lightGroups.lamp.
- Three's own, src/lights/SpotLightShadow.js 51 to 53: the map's camera is a perspective one; its angle of view is 2 times the light's angle times the focus; its far is the light's distance.
- So the bounds are a square cone from the bulb along the lamp's aim, near 0.05 m, far the reach. The numbers themselves and where the bulb and aim stand at frame 46: NOT READ. Why the bounds miss the other 8 boxes: still NOT told by file.
- Beside the note the lead carried (headcast.ts line 11, not read by me): for Sal's `head` the flag is FALSE, so line 515 of three's pass does not ask the bounds at all; for Vince's and Donnie's heads the flag is TRUE and the bounds decide. No count of mine differs from the note.

## 3. (iii) tests/table.far.browser.test.ts, its limit lines

- 98 to 103 (rough; hand.before-draw; frame 33; room.v1; 320 by 180): 101 the caster is there; 102 the table's draws in the lamp's pass 6 or fewer; 103 the frame 100 or fewer (typed, 100).
- 110 to 117: with both asked off, the lamp's pass over 8; held as a difference.
- 124 to 136 (B1067 (2)): 129 head mounts 3; 130 head and eyeball shapes 9 or more; 131 casting: none; 132 to 133 every shape of Sal's cigar casts; 134 to 136 with ?headsCast=1 three or more cast and the frame draws more.
- 156 to 160, 237 to 253 (B1765 (2), B2032): hand.whole, 1280 by 720, 12 frames (920 to 950; 960, 970, 980, 2280; 1040, 1110, 1120, 3160): the heads in the lamp's pass against out: 3 or more shapes switched (241), more draws in than out (242), 0 px differ (243).
- RECKONED, not run: 103 stands at 81. 102: my OFF holds the table as ONE draw of the lamp's map (table.caster); stands. 131 would NOT stand with the heads casting on rough unless asked by ?headsCast=1. 243 speaks of the lamp's map alone at its 12 frames; my frame is not among them.

## 4. (iv) tests/table.pack.top-maps.test.ts 156 to 170

- 156: the lights are set for rough. 157: each of the three top lights' castShadow is false. 158 to 161: no object of the stand-in holds a hook of its own before or after the shadow pass.
- 164 to 169: film with the lamp out: the same two (167, 168).
- RECKONED, not run: with a top light casting on rough, 157 would NOT stand; 159 to 160 would NOT stand if the hooks of lights.ts 995 to 1035 are set on rough. As the pair stands they stand.

## 5. (v) Does stats() count the top maps' passes

By file, yes, with one link not read.
- src/capture/api.ts 181: renderer.info.autoReset = false. 375, 413, 457: the page resets the count itself. 349, 416: it reads renderer.info.render. 987 to 989: stats() gives that last count (calls, triangles) and a share for one sample.
- Three's WebGLRenderer.js 1706: no reset inside a render when autoReset is false. 1712: shadowMap.render runs inside the render. WebGLShadowMap.js 158: one walk of all the lights that cast; 351: renderObject for each; 537, 551: each caster's draw goes by renderer.renderBufferDirect, the same call for every map. WebGLInfo.js 18 to 26: update adds one call and the triangles.
- Not read: the line where renderBufferDirect calls info.update (it is in another file of three's).
- Beside it: tests/table.far.browser.test.ts 207 to 212 and 242 hold "more draws by stats() with the heads casting than not"; a draw of the shadow pass is in stats() by that test's own expect. Trust 9 in 10.

## 6. Not read, by name

mountHead's body. The lamp's numbers and which file holds the look. Where the bulb and aim stand at frame 46. The line in three's where a draw calls info.update. Which draws stand between the page's reset and its read (api.ts 349 to 457). The counts of any test at its own frames with the heads casting. Time on a headset.

## 7. Standing

4 (b) of B7445 on paper, not granted. B588 (1) not moved. A reading, no mend, no cause named past the lines, no cost in time MEASURED, nothing MET. (D6) NOT MET c2, c3, c4; (D7) NOT MET c1 to c4 as worded. Half A closed as a reading; half B a road held. Limit of 32 not changed. Neither ON nor HEADS ALONE typed; no limit and no test of record changed. No start. No line under src. No head's file opened or changed. No film. No process stopped; /tmp/wt26 and its vite stay as they are; no tool of mine asks port 4607. No word to another builder, a reader or the clerk. Found, not mended: the list of PAPER_b7445.md; /tmp/b7419's 18 links and its want of a .git; the vite of /tmp/wt26. Nothing called MET on scratch. Nothing named, placed, offered or laid. I wait on the lead's word.
