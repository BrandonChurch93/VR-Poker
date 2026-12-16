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
