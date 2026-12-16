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
