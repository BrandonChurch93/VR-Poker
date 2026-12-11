# WORDS.B6235.road: bars and forecast of the one scratch build of B6235 (4). men_builder, 7:13 AM MT, Dec 11, 2026

Pushed BEFORE any line of the build. Road 1 of PAGE.B6235.md, the shoulders give way to the wrist.
Off f0ce806f on a new branch scratch/men_builder-b6235-road. Named to no one, offered to no one, nothing to the
joiner. Read by Node alone. No drawing. No clip, no row's bar, no test file, no pin, tick, seed or clock changed.

## What is built, and two places it is NARROWER than the paper (decided by me, said before the build)

1. THE JOIN ALONE. Only the pace of a clip joined at its own first step after the drawn steps of a way
   (`joinedPaceOf`, B3137 (3), B3156 (2)): there the band is counted from the join. On the join's drawn step j
   (1 to 8) the band opens by SHOULDERS_PACE_RAD as today, but by nothing where either wrist's step by the arms
   alone, from the drawn step before to this one (the numbers the lay-out reads: `armsOfDrawn`, `wristsOf`), is
   over WRIST_AIM_M (58.0 mm). The paper said "a step of the pace's first 8"; the other three places the band
   is asked (an action with no way, the walk's own steps, a sip's own pace) stay as they are. Why: STATED in
   PAGE.B6214, every one of the 138 cuts is at or after the sip's back, so each is a join after steps home.
2. NOTHING IS GIVEN BACK. The paper said what was withheld returns on the band's 9th step. Built so, that step
   would open by more than 1.5 degrees, and tests/men.pacestep counts a step that moves further than that as
   wide. So the band stays narrower by what was withheld (2.0 degrees at the very most) until the pace ends on
   the action's step 34 as today. No step opens further than it does today; the pace ends on the same step.
`shouldersBandAt` is not changed. Where the book holds no arms the band is today's.

Files: src/scenes/men/drawn.ts (one new giver of the join's band), src/scenes/vince/built/played.ts and
src/scenes/donnie/built/played.ts (hand it their book), src/scenes/vince/built/man.ts and
src/scenes/donnie/built/man.ts (`joinedPaceOf`: one line each), src/scenes/men/headsum.ts (the sum's twin of
that line). Nothing else.

## Bars (the read: the same 20 drawn steps as B6223's strip, by b6223/copy.py unchanged, on the build's tip)

(a) THE UNCUT SIP: no number changes. Its ten drawn steps read 47.97, 48.11, 48.10, 0.11, 0.14, 0.17, 0.21,
    0.24, 0.26, 0.29 mm to the 0.01 mm printed, and what is drawn on each is named as before.
(b) THE CUT, up to the join's first step: no number changes: 47.97, 48.11, 51.20, 27.41 mm.
(c) THE CUT'S DRAWN STEP 3 is not over its bar from his rest: no more than 60.00 mm.
(d) THE CUT'S DRAWN STEP 4 is not over its bar from his rest: no more than 72.57 mm.
(e) THE CUT'S DRAWN STEPS 5 TO 8: each no more than 60.00 mm.
(f) What the drawn layer says of each of the 20 steps (name, step, mix) is as before.
(g) tsc --noEmit: 0 errors. git status --short references/approved prints nothing.
A bar NOT MET: I stop, say which and by how much, and build nothing more.

NOT READ by this build's read, by name: tests/men.pacestep, men.pacebefore, men.pacejoin, men.secondturn,
men.sipcuts, men.joinread, men.wrists60, men.facereads, men.moneyfar's own rows and scene.men.heads. Until they
are read on the build's tip nothing is said of their pins, and Donnie and the sum are built but NOT READ.

## Forecast

(a), (b), (f), (g) MET. (c): 59.87 to 60.05 mm; MET by under 0.15 mm or NOT MET by under 0.05. This is where I
am most likely wrong: the clip's own step is 59.92 mm and the shoulders are not all that is laid on it.
(d) MET: 71.5 to 71.7 mm. (e) MET: step 5 43.5 to 43.8 mm (the quarter of a degree held on steps 3 and 4 goes
on it), step 6 11.5 to 12.3 mm, step 7 under 1.0 mm, step 8 under 0.5 mm.
The shoulders' turn on the cut's steps 1 to 6: -0.656, -0.406, -0.406, -0.406, -0.156, 0 degrees.
Cost: the read 5 to 10 s, a 21 KB copy under tests/ for that long, removed; tsc 30 to 120 s, writes nothing
(noEmit); commits a few KB. Lowest disk forecast 1,876 MB. Build 20 to 40 min.
