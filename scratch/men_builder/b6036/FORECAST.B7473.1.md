# FORECAST.B7473.1 — the men's builder, Dec 12, 2026, 11:13 PM MT, on the lead's B7473 (5)

Scratch paper. Nothing named, offered, laid or joined; nothing called MET. No start is granted by B7473; this
is the forecast the lead asked for, pushed first. The lead rules it.

## What is asked and why the kept print does not give it

ASKED: the giver's own hold on the DRAWN step, by count.

The kept print (hand.b7452.txt, blob 282c7f23) has the giver's hold on TWO steps only of each made stack: the
clip's touch step and its let go step of the first grab (lines `B7435 G`: "hold at touch", "hold at let go").
By reach.ts l.1116 to l.1119 the giver's hold on a tick is the pad on the clip's step of that tick; with the
giver's late 0 (MEASURED in lines G: touch 12 ticks from the action for Vince, 20 for Donnie) "hold at touch"
is the hold on step 3 (Vince) and step 5 (Donnie), "hold at let go" the hold on step 9 (Vince) and step 11
(Donnie). So from the kept print, with zero starts:

| Man | Clip's step | Drawn on counts | Giver's hold, stack on pile 0 | on pile 1 | at the table's point |
|---|---|---|---|---|---|
| Vince | 3 (touch) | 40 to 43 | (-0.403, 0.744, 0.026), 8.9 mm from the stack | (-0.342, 0.749, 0.088), 13.0 mm | (-0.499, 0.946, 0.000), 6.1 mm |
| Vince | 9 (let go) | 60 to 63 | (-0.375, 0.787, -0.059) | (-0.272, 0.796, 0.008) | (-0.272, 0.796, 0.008) |
| Donnie | 5 (touch) | 60 to 63 | (0.342, 0.762, 0.003), 8.0 mm | (0.389, 0.761, 0.074), 10.1 mm | (0.497, 0.946, 0.000), 5.6 mm |
| Donnie | 11 (let go) | not drawn after his top up (steps kept 6, 7, 8, 9, 13, 15 and on) | (0.328, 0.750, -0.011) | (0.341, 0.752, 0.075) | (0.341, 0.752, 0.075) |

Every other step (Vince's 0 to 2, 4 to 8, 10 to 30, his second grab on steps 15 and 20; Donnie's 0 to 4, 6 to
10, 12 to 20) is not in the print. Answer to B7473 (5): NO, but for the four lines above.

A limit said now: the giver's hold is the pad with the reach whole (the hand aimed at the stack, reach.ts
l.1099 to l.1108); the hand DRAWN after a top up is the clip's own, lifted (reach.ts l.1014 to l.1016, l.851
to l.861). So the giver's hold on the drawn step is a place the drawn hand is not at; the start would print
how far apart the two are on each count.

## The ONE start forecast (not granted)

- Command: `run.sh 83.75 holdstep.b7473.txt npx vitest run tests/zz_men.b7473.test.ts`; one process tree.
- The words: the words of zz_men.b7452.test.ts.txt (blob d50131cd) and lines `B7473 GS` more. NOT TYPED yet.
  They are pushed with their blob before any check and before the start; a check of the tool's words alone
  (bound 5 s, 1.02 s the last three times) is asked with them, not counted as the start.
- What the new lines read, rough, seed 1987, de06a74e, no line under src changed: on each count of the night's
  own push after the top up (Vince counts 24 to 147 of tick 68,312; Donnie counts 24 to 107 of tick 38,868),
  for a stack made by hand on pile 0, on pile 1 and at the table's point (as lines G make them): the giver's
  hold on the step DRAWN on that count (`giver(move).holdAt` on the tick whose step, by `clipStepOf` and
  `lateOf`, is the drawn step); its distance from where the stack lay; its distance from the nearest pad point
  and from the pads' middle as drawn on that count; and whether that step lies from the giver's touch to its
  let go (the stack rides the hold only there).
- Forecast, time: low 42 s, high 67 s, bound 83.75 s (MEASURED before on the same night walk: 48.72 s and
  51.69 s).
- Forecast, room: root at or over 1,640 MB before it, lowest 1,700 MB or more (MEASURED last: 1,725 before,
  1,711 lowest); memory at or over 1,640 MB before it, lowest 6,200 MB or more (MEASURED last: 6,421).
  Stop under 1,600 MB of either.
- Forecast, reds: none; 1 of 1 green; exit 0.
- Forecast, readings: every line of hand.b7452.txt the same, line for line; the four lines of the table above
  the same to the print's mm; on Vince's counts 40 to 47 and 84 to 91 the giver's hold for a stack on pile 1
  further than 30 mm from the nearest pad point as drawn (the drawn hand stands over the first pile); a line
  that cannot be read prints `NOT READ: threw` and is left.
- The throwaway copy tests/zz_men.b7473.test.ts is removed at once after; git status 0 lines.
- It gives the giver's hold on the drawn step by count for stacks made by hand, and no more: not a stack of
  the night's own (the night's stack.Vince.20 leaves from the table's point on count 0), not the 28, not the
  twelve pushes of another action, not film, not a headset.

Headset: UNKNOWN by name; the emulator is not a headset. Next correction is C42.
