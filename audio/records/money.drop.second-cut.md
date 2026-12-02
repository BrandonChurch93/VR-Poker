# money.drop: the second cut (Dec 2, 2026, 6:05 AM MT)

The manager's call M32 and its word of 5:50 AM MT asked for a second cut of the kept take, at no cost, checked as `kit/addenda/007`, section 3.3, asks. No call was made and no credits were spent. Nothing here says how the take sounds.

## Outcome

The second cut DOES NOT PASS.

Changed at 6:12 AM MT by the lead's Decision B82: the stretch 2.90 to 3.27 s, which the first cut shipped as piece 3, is not a whole event and left the shipped set at no cost. The first cut's four files stay on file under `audio/sfx/cuts/first-cut/` (`money.drop.piece1.wav` to `piece4.wav`). Take 1 holds three whole events where the row keeps 4; the fourth comes from the row's one remake (`audio/records/money.drop.remake.md`). Where this record says "piece 3" it means that stretch, as the first cut named it.

## What was measured

MEASURED with `node pipeline/sound/second-cut.mjs --id money.drop`; the numbers are in `audio/records/money.drop.second-cut.json`. Slices of 0.01 s; silence is 40 dB under the take's own peak (-1.4 dB); levels below are in dB under that peak.

- The first cut (silence 0.3 s): 0.24 to 0.81 s, 1.13 to 2.23 s, 2.90 to 3.27 s, 3.78 to 4.56 s.
- At silences of 0.09 s and shorter the take holds: 0.24 to 0.60 s (peak -4.1), 0.69 to 0.81 s (-13.0), 1.13 to 1.21 s (-35.1), 1.32 to 1.44 s (-33.2), 1.69 to 2.23 s (-7.0), 3.11 to 3.27 s (-24.5), 3.78 to 4.40 s (0.0), and two stretches under 0.05 s.
- Piece 3 of the first cut (2.90 to 3.27 s): peak -24.5; the three stretches near its level (1.13 to 1.21, 1.32 to 1.44, 3.11 to 3.27 s) are all 24 dB or more under the peak. None of them can take its place as a louder event.
- The only other stretch is 0.69 to 0.81 s. Section 3.3's two measured conditions hold for it: the cut would fall inside silence (0.60 to 0.69 s lies 44 to 59 dB under the peak; the take's floor is about 59 to 61 dB under), and it is 0.12 s long, above the 0.05 s floor.
- The third condition, "each piece is a whole event and not a part of one", does not hold by measure. Its peak (0.70 s) comes 0.35 s after the loudest point of piece 1 (0.35 s) and 8.9 dB under it. The other two loud events hold the same kind of second bump inside them: piece 2, loudest at 1.76 s, bumps 0.18 s after (10.2 dB under) and 0.38 s after (14.8 dB under); piece 4, loudest at 3.83 s, a bump 0.29 s after (10.7 dB under). So the stretch measures as the second bump of event 1.
- It also lies inside piece 1 of the first cut. Taking it as a piece would cut piece 1 short at 0.60 s.

## Described blind by a tool

STATED by a tool (`evaluate_audio`), Dec 2, 2026, 6:03 to 6:06 AM MT, on copies under `out/work/described/` whose names say nothing, each cut as it would ship (0.01 s before, 0.03 s after, the two fades). A model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."

- The stretch 0.69 to 0.81 s: "A person speaking."; "Silence."; "Nothing." Two more asks answered that no recording was given.
- Piece 3 as it ships (2.90 to 3.27 s): "A crunching bite."; "A clicking sound."; "A lighter clicking."
- Piece 1 cut short (0.24 to 0.60 s): "Nothing."; "Zipping a zipper."; "A single tap"; a fourth ask: "Silence."
- Piece 2 cut short (1.69 to 2.23 s): "Camera clicking."; "Crinkling plastic"; "A click."
- Piece 4 cut short (3.78 to 4.40 s): "Flipping pages of a book"; "A beep."; "A squeak." Two more asks answered that no recording was given.

The row asks for: a banded stack of bills landing on other bills: a dull papery pat. It must not be: coins, chips clattering. No answer names what the row asks for; no answer names coins or chips. The answers differ from ask to ask on clips this short. By `kit/addenda/009`, section 6, a description is evidence: it fails no take and buys no remake by itself. The outcome above rests on the measures, not on these texts.

## Not known

Whether a listener hears piece 3, or the stretch 0.69 to 0.81 s, as a whole event: UNKNOWN (nobody in the build can hear; Brandon has not heard it).
