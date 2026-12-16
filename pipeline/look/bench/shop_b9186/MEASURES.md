# B9186: the boombox's Eject with the mouse hands

Branch `agent/shop-boombox-eject`, from `ad36203b57460968611051afec66f14e5f6e98b6` (lead/gameplay, Dec 16, 2026).
Every figure below is MEASURED in Node (vitest, unit project) on a night `night.later`, seed 1987, the list read,
with the mouse source (`src/hands/sources/mouse.ts`) unless it says STATED or UNKNOWN.

## 2:11 PM MT, Dec 16: what the mouse can do on ad36203b, before any change

- The boombox standing by the chair, the pointer on its Eject key, on its Play key, button up and button down:
  no index fingertip came onto a key in 120 ticks each (`keyUnder` null on every tick). No use, no sound, door shut.
- The boombox in the right hand, T: `use.boombox.play`, sounds `tape.buttons`, `tape.hiss`, `tape.donnie`.
- The boombox in the right hand, Tab, the left hand's pointer: the held Eject key has no place in the picture
  (`screenOf` null); no fingertip on a key with the button up or down.
- Shift and T with the boombox in the hand: the same as T (it stopped the tape: `use.boombox.stop`, one
  `tape.buttons`); `tapeDoorOpen` stayed false, door share 0.00.
- So on ad36203b the mouse has no way to Eject: the door never opens with the mouse.

UNKNOWN: the headset; anything by ear.

## 2:25 PM MT, Dec 16: Shift and T as a real press of the Eject key, working tree (not yet committed)

What is being built (src/hands/sources/mouse.ts only; no shop code): Shift and T with the boombox in the hand
brings the other hand's index fingertip down on the boombox's own Eject key, and the shop's existing reader of
fingertips on keys (`keysPressed`, src/shop/boomkeys.ts) hears it. Plain T is unchanged.

MEASURED in the working tree (night.later, seed 1987, the mouse alone; tests/hands.mouse-boombox-eject.test.ts,
7 rows passed, and all 7 failed with the Shift branch switched off):

| carried by | fingertip on | ticks on | came on | tape sounds | uses | door | boombox moved under the finger | pressing wrist from its leaned shoulder | joints of the two hands apart, least |
|---|---|---|---|---|---|---|---|---|---|
| right, leaned, tape playing | left: eject | 13 | 1 | tape.buttons | use.boombox.stop | open, full 17 ticks later | 0.0 mm | 0.631 m | 32 mm |
| right, sat back | left: eject | 13 | 1 | tape.buttons | none | open, full 17 ticks later | 0.0 mm | 0.497 m | 32 mm |
| left, leaned, tape playing | right: eject | 13 | 1 | tape.buttons | use.boombox.stop | open, full 17 ticks later | 0.0 mm | 0.719 m | 31 mm |
| left, sat back | right: eject | 13 | 1 | tape.buttons | none | open, full 17 ticks later | 0.0 mm | 0.645 m | 41 mm |

The arm is 0.56 m; the reach's bound (BOUND.reachM + BOUND.leanMostM) is 0.79 m. Three of the four are past the
arm and inside the bound.

- A second Shift and T: one more `tape.buttons`, no use, the door stays open.
- T after it: `tape.buttons, tape.load, tape.hiss, tape.donnie`, `use.boombox.play`, the door shut 14 ticks after
  it began to shut; T again stops; Shift and T again ejects.
- Shift and T twice six ticks apart with the pointer moving: one coming-on, one `tape.buttons`.
- The button let go 10, 25, 32 ticks after the key: no coming-on, no sound, door shut. Let go 38, 45 ticks after:
  one coming-on, one `tape.buttons`, door open. In all five the boombox went back to the floor asleep, both hands
  empty, the pressing wrist 0.0 mm from its rest, and taken again T played (with `tape.load` where the door was open).
- The other hand full (his keys): no fingertip on a key, that wrist moved 0.0 mm, no sound, no use, no play.
- No boombox in the hand (empty, then his glass): the hands, the things and the sounds are the same by T and by
  Shift and T.

UNKNOWN: the headset; anything by ear; the page in a browser; the pressing hand against the handle as drawn (only
the middles of the joints of the two hands were measured).

## 2:42 PM MT, Dec 16: committed at ad630be4349962ff352981db6b85f843e8c085f0 (parent ad36203b + two notes commits)

Files of that commit: src/hands/sources/mouse.ts (the press), src/hands/mouse-keys.json (the "Hold T" row's words),
README.md (the generated table, one row, by `node tools/lib/keys-table.mjs --write`), src/shop/boomkeys.ts (its
header's note on the tape, comment only), tests/hands.mouse-boombox-eject.test.ts (new, 7 rows, unit project).
No shop code is changed: the shop hears the mouse's fingertip on the key with the reader it had.

MEASURED, tests (unit project, this sparse tree; the whole `npm test` was not run):
- The 7 new rows pass; all 7 fail with the Shift branch of mouse.ts switched off.
- 78 unit files that import the mouse's source, its keys' file, the boombox's keys or door, or the How to play
  words: 500 rows, 496 passed, 4 failed in 3 files. The 4 fail the same, to the last digit, with ad36203b's
  mouse.ts in this tree (expected failures: 4):
  - tests/hands.aim-served.test.ts, the hairspray row: 4.0337 against a bar of under 2;
  - tests/hands.aim-served.test.ts, the clippers on Sal: 0.9951 against a bar of over 1;
  - tests/hands.roll-on-pile.test.ts, SCRIPTED: 0.1636 m against 0.005 m;
  - tests/table.awardride.test.ts, night.first seed 1987: "pieces of a roll the dealer breaks with no real grip
    and release" one where none is expected.
  UNKNOWN whether those four fail on the lead's full tree or only in this sparse one.
- Not run: tests/engine.headset.test.ts and tests/page.test.ts (browser list of vite.config.ts; this tree has no
  built page), and every other browser test.
- `npx tsc --noEmit`: no line names mouse.ts, the new test, boomkeys or mouse-keys (the lines it does print name
  pipeline files this sparse tree does not hold).
- origin lead/gameplay stood at 1e7038e8be038973506cc41ecc88153f1b23b274 at 2:40 PM MT (21 commits past
  ad36203b); `git merge-tree --write-tree` of this commit with it wrote a tree with no conflict (its one change
  to these files is another line of README.md). The rows were not run on that merge.

MEASURED, found on the way and not changed:
- A carried boombox stands through the other hand at rest before any press (middles of that hand's joints inside
  the boombox's kind box under the bar's top: 2 right-held leaned, 0 right-held sat back, 21 left-held leaned,
  4 left-held sat back). During the press the right-held leaned case has more of them inside than before for
  19 to 21 ticks (5 to 6 at the most); the other three never have more than before.
- The card's tap pose as it was (B8224) put the two hands' joints 10 mm apart on this key and, the left hand
  carrying, the carrying wrist went round the pressing one: the boombox rose and fell 65 mm and the key was
  heard twice. Hence the pose of its own and the carrying hand held still for the press.

STATED (read in the code, not run): the watch up, or no way onto the key inside the reach's bound: no press.
src/shop/AGAINST-KIT13.md:82 and src/shop/PARTS-LIST.md:73 still say no key of the boombox moves; they are dated
readings (Dec 4) and were left as they are.

## 2:50 PM MT, Dec 16: B9229 received; the hands against the boombox AS DRAWN, at ad630be4, before any change

How it is measured (probe, not committed yet): the boombox's model as the shop draws it on the thing (rough tier,
716 triangles, fitted as src/shop/draw3d.ts fits it: box 0.45 x 0.298 x 0.164 m) where the hand has it
(`moreOf(world)[side].thing`); the hands' own files (public/models/hands, rough tier) posed by the unit's poser at
the wrist, curls and pinch the world has on that tick; every point of the hand asked whether it is inside a solid
of the model (six ways out, backs met less fronts met; inside when four ways agree) and how far from its surface.

MEASURED, night.later seed 1987, the mouse alone, hand's clay only (skin), carried and at rest / plain T / Shift+T:

| carried by | resting other hand, points of skin inside (deepest) | the same through plain T | through Shift and T, most |
|---|---|---|---|
| right, leaned | 605 (35.1 mm), little finger and palm | 605, all 80 ticks | 884 at tick 41 (thumb, palm, middle) |
| right, sat back | 0 | 0 | 169 at tick 39 (5.6 mm; thumb's pad 113, thumb's root 29, middle 25, palm 2), 20 ticks |
| left, leaned | 4853 of 6723 (66.1 mm), every group | 4853 | 4853 (at rest again) |
| left, sat back | 710 (11.5 mm), little finger, palm, thumb's root | 710 | 710 (at rest again) |

- The carrying hand's skin: 0 points inside in all four, at rest, through plain T and through Shift and T.
- With the cuff and the watch counted too (every point of the hand's one mesh): the resting hand 1558 / 0 / 6559 /
  1858 points inside; the carrying RIGHT hand has 24 (leaned) and 62 (sat back) points of its own cuff inside the
  model, 7.5 and 9.4 mm deep; the carrying left hand 0.
- So plain T adds nothing of its own; what lingers is the resting hand standing in the carried boombox (it was so
  before B9186), and the pressing hand's thumb and middle finger dip into the model for about 20 ticks of a press.
- The resting hand tried at places about its rest (its height and turn kept): a place with no point inside lies
  0.10 m to its own side (right carrying, leaned), 0.25 m (left carrying, sat back) and 0.40 m, or 0.30 m with
  0.10 m toward the seat (left carrying, leaned), each on the arm.

Not yet done: the fix; the watch and too-far stops as rows; latched and taken-again (regrip) cases.

## 3:05 PM MT, Dec 16: B9229, plain T and Shift and T by state, either hand, at ad630be4 (no change yet)

MEASURED, the same night, the hands now posed as src/hands/built.ts draws them (the wrist with the head's lean, so
the sleeve's line is the drawn one; the sleeve's mean over the ticks before is not read). "skin" is the clay alone,
"all" every point of the hand's mesh (cuff, nails, watch). Free disk 1,215 MB.

| carried by | state | other hand: skin / all inside, deepest | carrying hand: skin / all | plain T | Shift and T |
|---|---|---|---|---|---|
| right, leaned | carry | 551 / 1257, 32.5 mm, every tick | 0 / 326 | play (buttons, hiss, song), then stop | one buttons, door open, no use; next T: buttons, load, hiss, song |
| right, leaned | latched by the pointer leaving (cancel) | 551 / 1257 | 0 / 326 | nothing | nothing |
| right, leaned | latched by Tab | 6329 / 8270, 66.1 mm (the hand the mouse moves stands in it) | 0 / 334 | nothing | nothing |
| right, leaned | taken again (Tab back, button) | 1190 / 2194 on the way, 551 / 1257 at the end | 0 / 326 | stop | one buttons, door open |
| right, sat back | carry | 0 / 0 | 0 / 62 | play, then stop | one buttons, door open; 169 / 268, 5.6 mm, 20 ticks |
| right, sat back | latched (cancel) | 0 / 0 | 0 / 62 | nothing | nothing |
| right, sat back | latched by Tab | 6288 / 7782, 66.1 mm | 0 / 62 | nothing | nothing |
| right, sat back | taken again after Tab | 960 / 1096 on 6 ticks, then 0 | 0 / 0 | stop | one buttons, door open; 861 / 1073, 12.2 mm, 40 ticks |
| left, leaned | carry, latched (cancel), taken again | 4853 / 6299, 66.1 mm, every tick | 0 / 294 | play / nothing / stop | one buttons, door open (carry and taken again); nothing latched |
| left, leaned | latched by Tab | 6723 / 8511 (all of the skin) | 0 / 300 | nothing | nothing |

- In every state where plain T is heard, it is heard once (one `tape.buttons`, one use); latched, neither key does
  anything, and after the hand has it again both do what they did: no state was found where a key stays dead.
- The lingering contact is the EMPTY hand, in three forms: at its rest under the carried boombox; following the
  pointer into the boombox after Tab; and the pressing hand's thumb and middle finger on the key.
- The carrying hand's skin is never inside; its sleeve (cuff) is, 62 to 334 points, in the grip as it is.

In the tree, not committed (no test has run on it yet): the empty hand's place asked clear of the boombox's box, and
the press's ways tried against the body and the handle.

## 3:22 PM MT, Dec 16: B9229 heartbeat, the change in the tree (not committed: its tests are not written or run yet)

In src/hands/sources/mouse.ts only: an empty hand's place is asked clear of the boombox the other hand has (the hand
read as balls about its joints and down the sleeve's line, against the kind's box), to its own side first, on the
arm as drawn (0.56 m) and 0.2 m off the other wrist; it does not go through the boombox to a place (it keeps to the
clear place nearest where it is until the straight way is clear); and the press takes a way whose joints are out of
the body and the handle. Four other tries were measured and dropped (a step guard, the sleeve in the press's test,
more ways onto the key, a way up beside the boombox first: the last gave two key sounds for one press).

MEASURED with the probe on that tree (same night, the hands and the boombox as drawn), other hand's skin / all points:

| carried by | at rest, plain T | Shift and T | after Tab (hand the mouse moves), pointer across it | taken again, T, Shift and T |
|---|---|---|---|---|
| right, leaned | 0 / 0 | 0 / 346 (sleeve, 49.9 mm, 42 ticks) | 0 / 0 | 0 / 0, 0 / 0, 0 / 346 |
| right, sat back | 0 / 0 | 0 / 66 (15.0 mm, 44 ticks) | 0 / 0 | 0 / 0, 0 / 0, 1079 / 1339 (12.2 mm, 40 ticks; the boombox was 0.33 m to the right by then) |
| left, leaned | 0 / 0 | 0 / 38 (2.3 mm, 34 ticks) | 0 / 0 | 0 / 2 on 1 tick, 0 / 0, 0 / 22 |
| left, sat back | 0 / 0 | 0 / 124 (38.8 mm, 64 ticks) | 0 / 0 | 0 / 0, 0 / 0, 0 / 216 |

Still open on that tree: after a press the pressing hand stayed up where it waits (1.205 m) in two cases, because the
straight way down to its place was not clear; the boombox carried fast across the resting hand (380 points of skin,
22 ticks); the sleeve of the pressing hand; the carrying hand's own sleeve (0 to 326 points).

## 3:31 PM MT, Dec 16: B9229 heartbeat, the tree's last two changes and its two test files (not committed yet: the other affected files have not run on it)

Two more changes in src/hands/sources/mouse.ts, `eject`:

- the pressing hand's line ends where the hand was before the press (it goes back the way it came), not where it
  waits. MEASURED after it: in the four carried cases the pressing wrist is under 2 mm from where it rested.
- a way onto the key that has a joint in the boombox is no way (before: taken for want of a clear one). MEASURED before
  it, the right hand carrying the boombox 0.31 to 0.32 m to its own side, sat back, the pointer at four places: one
  press each, 1,030 to 1,076 points of the pressing hand's skin inside, 12.2 mm, 40 ticks. MEASURED after it at the
  same four places: no press, no sound, no use, the door shut, the left wrist moved 0.0 mm, 0 points inside; plain T
  there plays. STATED: this is a place where Shift and T now does nothing (it ejected there before, through the body).

tests/hands.mouse-boombox-clear.test.ts (new, 9 rows, unit) MEASURED on that tree: 9 passed, 123 s
(/tmp/clear2.log). tests/hands.mouse-boombox-eject.test.ts (B9186's 7 rows): 7 passed after one row's `rest` is read
before the boombox is taken (on the tree it failed at 99.9 mm: the row read the rest while carrying, which is now the
place out of the boombox's way; let go, the hand is back at its own rest). No other row of it was changed.
