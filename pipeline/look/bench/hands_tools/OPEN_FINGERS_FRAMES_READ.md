# Which tick of the take lays the four fingers open to the eyes (for (JC2))

hands_unit_twentyfive, 04:04 MT. A read by the script's own numbers, no draw, no build, no picture. The take is
`hand.whole`, seed 1987, 9,300 ticks at 60 a second, played by `startNight` (src/capture/worldtake, read only) on the
standing tree ad2d9f1e. The tool is `open_fingers_frames.mts` beside this page: each tick it reads
`world.hands.<side>` (the wrist, the curls, what is held) and the eyes' place, and takes the palm's facing as the
wrist's -y (src/hands/skeleton.ts line 4: "fingers point along -z, the palm faces -y") against the line from the wrist
to the eyes: 1 the palm faces the eyes, -1 the back does. Every number here is MEASURED by that tool unless said.

## What was found

1. The four fingers open (their mean curl 0.15 or under; `CURLS.open` is 0.08 to 0.10) on the first 3,200 ticks:
   the left hand in two stretches, ticks 1658 to 1671 and 1746 to 1764, facing -0.66 to -0.58; the right hand in one,
   ticks 2887 to 2903, facing -0.83 to -0.76. In all three the BACK of the hand is to the eyes. The least curl is
   0.095 on both hands. They are the reaches to a thing (the open hand of a reach, src/hands/poses.ts line 70).
2. The palm to the eyes (facing 0.3 or over) over all 9,300 ticks:
   - the left hand on 111 ticks, one stretch, 4018 to 4128 (1.85 s): facing 0.36 to 0.93, 0.40 m from the eyes at the
     nearest; the middle, ring and little fingers at a curl of 0.265 to 0.30, the index at 0.275 to 0.64; it holds
     `card.3` by the pinch from tick 4057 or before (the pull out of the fan). The most open palm toward the eyes of the
     whole take is its tick 4057: facing 0.86, the four fingers' mean curl 0.29.
   - the right hand on 3,177 ticks, three stretches (2959 to 5117, 5241 to 5276, 8319 to 9300): facing 0.34 to 0.98,
     the four fingers' mean curl 0.52 to 0.53, holding `fan.You` by the pinch the whole time: the look.
3. So no tick of the take lays the four fingers open (0.15 or under) with the palm to the eyes. The nearest is the left
   hand at ticks 4018 to 4128, its three last fingers at 0.30 (the rest pose holds 0.32 to 0.36) and a card in its
   pinch; and the right hand at the look, its fingers closed to 0.52 behind the fan.

## What this does to (JC2)

- (JC2) asked a frame "where they lie open to the eyes (which frame: UNKNOWN, to be found and named before any
  build)". Found: there is none in the take. The frame nearest to it is tick 4057 (frame 2028 at 30 a second), the left
  hand. Whether the cards of the fan, or the pulled card, stand between that palm and the eyes there is UNKNOWN: it is
  not read by these numbers and no draw is allowed me now.
- A line drawn at the four fingers' joints on the palm's side would be seen, by the take as it stands, for 1.85 s on
  one hand at a curl of 0.3, and at the look on the right hand's fingers where the cards do not cover them (how much
  of them shows there: UNKNOWN by these numbers; my stills of frame 1500 are the standing read of that and were not
  measured for this).
- STATED, mine: (JC2) as written cannot be read on the page of this take. If it is ever built it wants either its
  bar read at tick 4057 with what the cards hide said first, or a read off the page (the hand alone, a probe's, never
  the game's). No build is asked.
- What a tracked hand or a headset would show of an open palm stays UNKNOWN and is said so (B5363).

## Standing

No build, no draw, no picture, no test run. The tree was clean before and after (0 lines of status). No recorded
number was measured again (B5791 (5)): the curls and the wrists are read from the world as the take plays, not from
any test's recorded row.
