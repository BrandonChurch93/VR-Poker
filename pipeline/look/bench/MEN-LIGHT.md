# The men's light at head height: the bench's numbers (B129)

Written Dec 2 2026, 9:04 AM MT, by the third builder of the look, for the manager. Tree: `agent/world` after the
merge of `origin/main` at 3d905523 (join 27 is in it: the stand-in men wear the world's materials and answer the
live lights). Nothing here is judged. Every number is MEASURED on the builder's machine (4 cores, software
drawing) unless it says STATED or UNKNOWN.

Nothing of this is in `config/look.json`'s live groups or in `src/world/lights.ts`. Every trial is put on the page
by the bench only (`src/world/bench/trial.mjs`, switch `--trial JSON` of `src/world/bench/still.mjs` and
`src/world/bench/heads.mjs`).

The three trials:

1. `wide`: a wide light at the bulb, 89 degrees, softness 0.1, no shadow, strength 0.764 (the bake's wide light:
   as strong as a plain bulb 2.5 m away). It dims and goes out with the lamp.
2. `bounce`: the lamp's bounce light (a sky light from below, strength 4.0 today) times a factor.
3. `fill`: the room's fill (a sky light, live 1.5 today) times a factor.

"Together" is wide 0.764 + bounce x0.25 + fill x4. "Wide doubled" is wide 1.528 + bounce x0.25 + fill x4.

## Worse numbers first

- V1's patch mean rises with both sets (lamp on; lower is nearer the approved picture): base 14.679, together
  15.300, wide doubled 15.729. The patches that move away are the ones the men's heads fill: r1c1 (Vince) and r1c5
  (Donnie).
- In V1 the lower half of Vince's and Donnie's heads gets darker with both sets: Vince 49.4 -> 34.4 -> 37.2,
  Donnie 47.1 -> 30.0 -> 31.3 (L*; base -> together -> wide doubled).
- With trial 1 alone the lower half of every ball stays lighter than its upper half. The bulb sits 0.26 to 0.33 m
  above head height and about 0.85 m to the side (STATED from the layout), so its light reaches a head about 20
  degrees above level. No strength of trial 1 changes that angle.
- Trial 2 alone makes every ball darker (it only takes light away).
- With the lamp off and the fill x4 the room's walls do not change (the baked room does not answer live lights), so
  the heads' upper halves read L* 24 where V3's left wall reads 19 to 24 with the lamp off.
- The cost in milliseconds could not be told apart from the machine's own spread (below). A headset is UNKNOWN.
- The table's things and the player's hands are flat stand-ins: they answer no light, so V1's table patches do not
  move, and they stay light with the lamp off (SEEN in the lamp-off stills).
- The copies' faces read lighter than anything here: V1's copy reads L* 64 to 76 on the lit side of each face; the
  skin-like ball's highest read from the player's side is 58.3 (wide doubled, Sal; 63.6 from the lamp's side, Donnie).

## (a) V1 before and after, film tier, 2720 by 1530, frame 33 of hand.before-draw, seed 1987

Pixels that differ from the base still of the same lamp state, of 4,161,600:

| set | lamp on: pixels, worst of 255 | lamp off: pixels, worst of 255 |
| --- | --- | --- |
| base | 0, 0 | 0, 0 |
| together | 1,778,353, 80 | 1,191,238, 84 |
| wide doubled | 1,798,297, 92 | 1,191,238, 84 |

With the lamp off the two sets give the same still to the last pixel (the wide light is out with the lamp).

The table patches of V1 (L* of the frame, distance to the picture; the picture's L* is 53.2, 61.6, 54.3):

| set | r3c2 | r3c3 | r3c4 | mean of all 15 patches |
| --- | --- | --- | --- | --- |
| base, lamp on | 73.1, 23.1 | 65.9, 15.2 | 62.0, 10.2 | 14.679 |
| together, lamp on | 73.1, 23.1 | 65.9, 15.2 | 62.0, 10.2 | 15.300 |
| wide doubled, lamp on | 73.1, 23.1 | 65.9, 15.2 | 62.0, 10.2 | 15.729 |
| base, lamp off | 72.9, 23.0 | 65.9, 15.2 | 62.0, 10.2 | 31.671 |
| together, lamp off | 72.9, 23.0 | 65.9, 15.2 | 62.0, 10.2 | 28.162 |
| wide doubled, lamp off | 72.9, 23.0 | 65.9, 15.2 | 62.0, 10.2 | 28.162 |

The table patches do not move in any set: what fills them is flat (the felt's stand-in, the bills, the cards). The
approved picture V1 is a lamp-on picture; the lamp-off means are here for the record only.

Before the merge of main (the men flat): 0 of 4,161,600 pixels differed with trial 1.

## (b) The three men from the player's seat (V1), the stand-in heads

L* of a box on each head in the same six stills, upper half and lower half (boxes as parts of the width and
height: Vince upper 0.03,0.08 size 0.10,0.12; lower 0.03,0.27 size 0.10,0.12. Sal upper 0.475,0.285 size
0.025,0.04; lower 0.475,0.345 size 0.025,0.04. Donnie upper 0.84,0.16 size 0.10,0.10; lower 0.88,0.33 size
0.09,0.09). The heads are the stand-ins' (a rough ball in the clay's material), not the built heads.

| set | Vince upper, lower | Sal upper, lower | Donnie upper, lower |
| --- | --- | --- | --- |
| base, lamp on | 37.5, 49.4 | 40.5, 59.4 | 39.6, 47.1 |
| together, lamp on | 42.6, 34.4 | 50.6, 53.4 | 46.0, 30.0 |
| wide doubled, lamp on | 50.8, 37.2 | 60.1, 57.7 | 54.2, 31.3 |
| base, lamp off | 4.6, 0.9 | 4.9, 1.8 | 4.3, 1.1 |
| together, lamp off | 24.4, 8.9 | 24.7, 9.3 | 24.7, 9.9 |
| wide doubled, lamp off | 24.4, 8.9 | 24.7, 9.3 | 24.7, 9.9 |

The stills (film tier, shrunk to 1568 wide; each film still took about 65 s to make, two at a time):

- `v1.base.lamp-on.jpg`, `v1.base.lamp-off.jpg`
- `v1.together.lamp-on.jpg`, `v1.together.lamp-off.jpg`
- `v1.wide-doubled.lamp-on.jpg`, `v1.wide-doubled.lamp-off.jpg`
- `balls.base.jpg`: the grey ball at each man's head under the base light (made before the merge of main).

## The balls at head height

A ball 0.18 m across at each man's head (Sal 0.00, 1.29, -0.88; Vince -0.86, 1.35, 0.01; Donnie 0.84, 1.29,
-0.01), grey #8e8e8e, and beside it one in a skin-like colour ("clay"). L* of the whole ball (upper half, lower
half). P is the side to the player's seat, L the side to the lamp. Base and trial 1 are at the film tier; the
others at the rough tier (the base at rough differs from film by at most 0.2). All made before the merge of main;
the balls and the lights are the same after it.

Base, all lights:

| | grey P | grey L | clay P | clay L |
| --- | --- | --- | --- | --- |
| Sal | 38.2 (32, 43) | 34.0 (26, 40) | 48.5 (42, 54) | 44.3 (36, 51) |
| Vince | 34.1 (30, 38) | 33.0 (29, 36) | 44.1 (40, 48) | 44.4 (40, 48) |
| Donnie | 39.3 (34, 44) | 39.3 (30, 46) | 49.1 (44, 53) | 50.0 (40, 58) |

Base, lamp off: Sal grey 1.3 / 2.0, clay 2.6 / 4.1. Vince grey 2.1 / 6.5, clay 5.3 / 16.2. Donnie grey 1.2 / 4.3,
clay 2.5 / 10.6. With the bounce light at 0 and the lamp on (grey P / L): Sal 12.5 / 10.6, Vince 3.4 / 7.8, Donnie
15.9 / 20.4. The fill alone: 1.2 to 2.0.

Trial 1 alone (wide 0.764), lamp on. Lamp off is the same as the base:

| | grey P | grey L | clay P | clay L |
| --- | --- | --- | --- | --- |
| Sal | 46.3 (43, 49) | 44.3 (39, 49) | 57.3 (54, 60) | 55.6 (50, 60) |
| Vince | 40.5 (39, 42) | 43.7 (41, 46) | 51.2 (50, 52) | 55.7 (53, 58) |
| Donnie | 44.8 (42, 47) | 48.2 (41, 54) | 54.8 (53, 57) | 59.3 (53, 65) |

Trial 2 alone, lamp on:

| | bounce x0.5: grey P, L | clay P, L | bounce x0.25: grey P, L | clay P, L |
| --- | --- | --- | --- | --- |
| Sal | 27.4 (22, 32), 24.1 (16, 30) | 37.1, 33.5 | 20.6 (15, 25), 17.9 (10, 23) | 29.7, 26.6 |
| Vince | 21.2, 22.3 | 29.9, 33.2 | 12.8, 15.6 | 20.4, 26.1 |
| Donnie | 28.8, 30.8 | 38.0, 41.3 | 22.6, 25.8 | 31.2, 36.2 |

Trial 3 alone:

| | fill x4, lamp on: grey P, L | clay P, L | fill x4, lamp off: grey P, L | clay P, L | fill x7, lamp off: grey P, L | clay P, L |
| --- | --- | --- | --- | --- | --- | --- |
| Sal | 42.9 (39, 46), 40.7 | 53.6, 51.6 | 11.4 (16, 6), 15.2 | 18.5, 23.3 | 20.9 (26, 13), 26.0 | 29.9, 35.9 |
| Vince | 39.1, 39.7 | 49.7, 51.4 | 11.9, 18.9 | 20.0, 30.0 | 20.9, 28.5 | 30.5, 40.2 |
| Donnie | 43.7, 45.0 | 53.8, 55.9 | 11.2, 17.5 | 18.1, 26.7 | 20.6, 27.8 | 29.4, 38.1 |

Fill x7 with the lamp on (grey P): Sal 47.2 (46, 49), Vince 43.6 (44, 43), Donnie 47.8.

Together (wide 0.764 + bounce x0.25 + fill x4):

| | lamp on: grey P | grey L | clay P | clay L | lamp off: grey P | grey L | clay P | clay L |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Sal | 38.3 (39, 38) | 39.6 (37, 42) | 49.9 (51, 49) | 51.4 (49, 54) | 26.8 (32, 20) | 31.0 (34, 28) | 37.3 (43, 30) | 42.3 (45, 39) |
| Vince | 30.4 (33, 27) | 38.3 (39, 38) | 40.9 (44, 37) | 50.9 (51, 50) | 23.5 (28, 16) | 33.4 (36, 31) | 33.4 (39, 26) | 46.0 (48, 44) |
| Donnie | 36.5 (38, 35) | 44.1 (40, 48) | 46.7 (48, 45) | 55.8 (52, 60) | 22.8 (28, 16) | 32.5 (35, 30) | 32.0 (38, 24) | 43.9 (47, 41) |

This is the first set where the upper half is lighter than the lower on the player's side of all three balls.

Other mixes, lamp on, grey P then clay P:

| | wide + bounce x0.5 | wide + bounce x0.25 | wide + bounce x0.5 + fill x4 | wide + bounce x0.1 + fill x4 | wide doubled + bounce x0.25 + fill x4 |
| --- | --- | --- | --- | --- | --- |
| Sal | 37.9 (36, 40); 49.2 | 32.8 (32, 34); 44.1 | 42.7 (43, 43); 54.2 | 35.5 (37, 34); 47.1 | 46.6 (49, 44); 58.3 |
| Vince | 30.1 (30, 30); 40.4 | 23.9 (25, 23); 33.7 | 35.7 (38, 34); 46.5 | 26.9 (30, 22); 37.2 | 37.7 (42, 33); 48.5 |
| Donnie | 36.1 (35, 38); 46.0 | 31.2 (30, 32); 40.9 | 40.9 (41, 40); 51.2 | 33.7 (35, 32); 43.9 | 42.6 (45, 40); 52.7 |

For scale, the approved pictures' faces (L* of three boxes on each face of the copies, lightest first): V1's copy:
Vince 69.9, 65.6, 24.9; Sal 76.0, 41.2, 37.5; Donnie 64.3, 52.3, 23.2. F1's copy: 76.3, 49.5, 55.0, its backdrop
87.2.

## The cost

Rough tier, 1280 by 720, V1 with the bench's ball, head and cloths in view, the frame drawn a second time, two
runs each, alone on the machine, before the merge of main:

| | drawn again, run 1 | run 2 | draws a sample | triangles a sample | textures |
| --- | --- | --- | --- | --- | --- |
| no trial | 490 ms | 447 ms | 32 | 183,011 | 19 |
| wide, no shadow | 446 ms | 488 ms | 32 | 183,011 | 19 |
| wide, one shadow | 493 ms | 474 ms | 38 | 255,587 | 21 |

The spread from run to run (about 45 ms) is larger than any difference between the rows, so the milliseconds say
nothing either way on this machine; the counters are the firm part: one shadow adds 6 draws, 72,576 triangles and 2
textures a sample. A headset is UNKNOWN.

## How to make these again

- `node src/world/bench/heads.mjs --tier film --balls grey,clay --states all,lampOff --trial '{"wide":{"strength":0.764},"bounce":0.25,"fill":4}' --out out/work/world/try/x.json` (film about 150 s, rough about 15 s).
- `node src/world/bench/still.mjs --view room.v1 --format 2720x1530 --tier film [--lamp 0] --trial '...' --out out/work/world/men/x.png` (about 65 s).
- Cost: the same still at `--tier rough --format 1280x720 --timing 1 --bench ball,head,cloths`, with `"shadow":true` in the wide trial for the shadow.
