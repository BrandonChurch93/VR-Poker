# B7260 (3), (4): the laugh laid over after a cut laugh, eased. FORECAST, pushed before the scratch commit and before the one start. Written 5:47 PM MT, Dec 12.

BY FILE (read in git at 0743e0b4, no start): the drop is made by three files together. laughs.ts:176 (the men's) gives no overlay while his action is the laugh and size 1 on the next step; laughover.ts (the men's) lays the turns on spine_1, spine_2, chest, both shoulders, neck AND head, after the look has aimed the head; man.ts 2599 to 2631 (Sal's scene's) asks for it after applyBody and gives the size. The size is given in man.ts at line 2614, so the lead's way (the size eased from the cut's step) can be made in man.ts alone. B7260 (5) does not hold: I go on.

THE CHANGE, ONE FILE, src/scenes/sal/built/man.ts, on scratch branch agent/sal2-laugh-ease-trial, one commit over 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5:
- after line 270 (DrawOptions): 2 lines, `laughEase?: false`, a switch for the tests as `laughOver?: false` is (false: as before).
- at line 2614 (the line that makes `laid`): 8 lines in, 1 changed. Where his slice says cut === true and the action before was this row's laugh (laidOverOf's own rule: before.action is "laugh" and before.since >= lineSince), the size is multiplied by smoothstep01((n + 1) / (TRANSITION_BLEND_STEPS + 1)), n the puppet steps since the action began: the pose's own going-over curve and its own 9 steps, no new number. Whole from the 9th step after the cut. A laugh the row's beats stopped (no cut) is laid as it was.
- 12 lines of difference in all. No other file. laughover.ts and laughs.ts not touched.

RECKONED from the file (not run): on the cut's step the size is 0.02 to 0.03 in place of 1; the trunk keeps the laugh's pose it held (the mix still carries it) and the laugh's own motion comes back in over 9 steps; the head ends where it ends now (the whole laugh laid on it from the 9th step: his 17.95 deg stays, spread over 9 steps).

FORECAST OF THE ONE START (bound said below)
F1. tsc exit 0.
F2. The moment is found by my walk (startNight, night.later, seed 9, capture) on tick 92380: action "call", cut true, the action before a laugh begun 92364, the line D2.r02 begun 92353. If my walk does not hold it there, the nearest cut laugh of the walk is read and said so.
F3. Standing way (laughEase: false), the turn of body.mount in the room on the step 92376 to 92380: 13 to 17 deg (the faces' owner's 15.11 is a pitch, STATED by him; mine is the mount's whole turn).
F4. Mended: that step 6.0 deg or under (the laugh cap's own 5.00 and under 1.0 of the laugh laid over).
F5. Mended: the largest step of 92356 to 92532 is 10.5 to 11.5 deg and lies BEFORE the cut (92368 to 92376, the laugh cap's ease-in, not changed by this); no step after the cut over 11.0 deg. RISK: his page names +8.61 deg at 92384 to 92388 and +9.48 at 92528 to 92532 as it stands; what makes them is NOT READ; they may stay.
F6. The size laid on 92380: standing 0.5 to 1.00; mended 0.02 to 0.03, whole on 92416.
F7. Mended: on no step of 92380 to 92424 does the head stand over the head drawn with nothing laid over by more than 1.0 deg.
F8. The chest's turn in the room on the cut's step: mended within 2.0 deg of standing (the trunk does not jump).
F9. Rough and film alike within 0.5 deg.
F10. The files of record that read the laugh laid over, as many as the bound lets, in this order: scene.sal.laugh-stop-headstep, men.laughover, men.laughstop-headstep, faces.sal-laugh-pitch-ease, men.rowact, men.actlaugh, men.laughsaid, men.breathrow, scene.sal.joined, scene.sal.head-slice, men.laughbuild: no row red by this change. WHAT COULD TURN RED: a row that pins Sal's drawn bones, his head's step or the laid size on one of the 9 steps after a game's cut of his row's laugh; which do, UNKNOWN. A red file is mailed by name; whether it is red on 0743e0b4 too is NOT READ by this start (one start).

THE START: one runner, one process at a time: tsc (bound 300 s), then one scratch read (bound 600 s; a test file of mine copied into tests/ for the run and taken out by the runner, in no commit), then the files of F10 (240 s each). Whole bound 1,380 s; files the bound does not reach are said NOT RUN by name. Floors: root and memory 1,640 MB before a start, stop under 1,600 MB.
If F3 falls (my read does not show the drop as it stands), the read tells nothing of the mend: said so, no second start.
Mail by 6:40 PM MT. Nothing named, offered or laid; no test, record or limit changed.
