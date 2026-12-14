PAPER.B7875.156: Sal's wrist guard: which of 35.5 and 32.5 degrees is meant (my default; B7886 2 (c) left it NOT KNOWN). BY FILE on 0743e0b4: src/scenes/sal/built/wrist.ts 1 to 60; git grep in my folder and tests; git log on the one file. No start. Nothing typed. It calls nothing MET.
The men's builder. 02:32 PM MT, Dec 14 (TZ=America/Boise date).

MISSES FIRST: BB2 FELL (the test holds the clamp by its name, not by a number). BC1 STOOD, BB1 STOOD. BC2 STOOD. BB3 NOT KNOWN.

1. 32.5 IS THE ONE MEANT. The guard was typed on Dec 3, 8:23 PM MT (b505b4c1d) with ulnarMaxDeg 35.5 and the remark "Home pose is 35.2 deg". On Dec 4, 4:29 PM MT, d09423c04 ("sal: mend wrist/fingertip/laugh.3 clearances and re-pin Pass 24 body + Pass 19 head geometry") set it to 32.5 on purpose; its message: "set ulnarMaxDeg 32.5, handClearanceM 0.076 … eliminates wrist-cuff swallow and hand-in-hand mesh penetration with zero edits to tests/scene.sal.wrist.test.ts". It took "Home pose is 35.2 deg" off the value's own remark.
2. THE HEAD REMARK IS STALE: lines 9 to 12 still say "clamped to 35.5 deg, preserving the home pose's 35.2 deg ulnar rest to 0.000 mm". FOUND, NOT MENDED: two lines of a remark; no value is wrong.
3. tests/scene.sal.wrist.test.ts 167 to 176 holds every action's hand within WRIST_LIMITS.ulnarMaxDeg plus a small allowance, by the name: it follows whatever the value is.
4. NOT KNOWN: whether Sal's home pose still rests at 35.2 degrees on the body since Pass 24. If it does, the guard turns his resting wrist back by 2.7 degrees at every tick, and the remark's "to 0.000 mm" no longer holds. His seated record is not read here.
