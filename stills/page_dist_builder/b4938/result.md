# The eleventh card job (B4938): what it read

Written 5:32 AM MT, Dec 9, 2026. Every line MEASURED on the card unless marked. Readings only: no row, no bar, no mend drawn,
no file of the game touched, no size changed in src. Both reload rows stay NOT MET by name and the bar of 5 s stays. The cause
of the empty maps stays UNKNOWN by name. The question and the way are in question.md (pushed before the job, 6abb6e2c).

## The job and its charge

job-vrpoker-eleven20, app ap-NletR9R4MFOytsXz9t2v2S, call fc-01M9DC4YDW7172V6E22CKGF71A. Submitted once, 5:23:27 to 5:23:54 AM
MT; on the card 5:23:49 to 5:29:14 AM MT. One Tesla T4 (driver 620.70.06), 4 processors and 16,384 MB asked, the game's folder
of cc39f475, drawer "ANGLE (NVIDIA, Vulkan 1.4.357 (NVIDIA Tesla T4 (0x00001EB8)), NVIDIA)" in every load.

THE CHARGE: 325.5 s on the card (326.0 s with its own cleanup), of the 900 s it was allowed. All fifteen loads ran; none was
out of time. The charge in credits is UNKNOWN: it cannot be read by me. Beside it: the tenth took 174.9 s.

The job's own file is gone from the Volume at its end (the Volume lists the same eight older files as before).

## (1) The three top lights' maps, a fresh seated film page per size, three loads each

In every load the three lights were found with no map made yet, 54 to 78 frames given to the page before the seat and 0 at the
seat; at 1024 and 2048 the size was set then (512 to 1024, 512 to 2048) and not switched. Read through the texture, after
frame 21 and after frame 120 at the seat: px at 0 / px over 0.

| size | load | Sal | Vince | Donnie | the same after 120 |
|---|---|---|---|---|---|
| 512 | a | 0 / 262,144 | 262,144 / 0 | 262,144 / 0 | yes: Vince's and Donnie's still only 0 |
| 512 | b | 0 / 262,144 | 0 / 262,144 | 0 / 262,144 | yes |
| 512 | c | 0 / 262,144 | 0 / 262,144 | 0 / 262,144 | yes |
| 1024 | a, b, c | 0 / 1,048,576 | 0 / 1,048,576 | 0 / 1,048,576 | yes, all three loads |
| 2048 | a, b, c | 0 / 4,194,304 | 0 / 4,194,304 | 0 / 4,194,304 | yes, all three loads |

- At 512 one load of three had two maps holding only px at 0 (Vince's and Donnie's), and they stayed so to frame 120. The
  other two loads had none. So at 512 whether a map is empty, and whose, changes from load to load: the tenth's two still
  loads had Vince's alone; the tenth's seated page, sizes switched on it, had all three.
- At 1024 and 2048 no map held only px at 0 in three loads each, at either stop.
- Where a map is not empty, the px over 0 are part at far and part between (512: Sal 155,537 to 157,687 at far, Vince 205,201
  to 206,837, Donnie 204,751 to 205,388), as under software.
- Beside it, not asked for: at 512 the COPY of each map's depth into another target reads 262,144 px at 0 for all three
  lights in all three loads at both stops, also where the texture read holds none at 0. At 1024 and 2048 the copy reads the
  same counts as the texture read in every load. (Job 8 read the same of the copies at 512.) Why: UNKNOWN.
- On rough the three top lights cast no shadow (cast false) and no map of theirs is made at any size, at either stop.

## (2) At 512, Vince's light's map settings against Sal's and Donnie's

Read on 512 load a, after frame 120: the load in which Vince's and Donnie's maps held only px at 0 and Sal's did not.
84 values a light: the light, its shadow, the shadow's camera, the map, the depth texture, and the drawer's own answers for
the map's framebuffer and texture.

- 77 of the 84 are the same in all three. Among them: SpotLight, cast on, visible, map size 512x512, bias -0.0008, normal
  bias 0.024, radius 2, 8 blur samples, auto update on; camera near 0.4, far 1.65, 32 degrees, aspect 1, the same projection;
  map 512x512, no samples, depth texture of format 1026 and type 1014 (24 bits), compare 515; the drawer says the framebuffer
  is complete (36053), its depth is that texture at level 0 with 24 bits, no stencil, one colour texture of 8 bits; the
  texture compares (34894, 515), linear, clamped, immutable, one level.
- The 7 that differ: who; the order among the scene's ten lights (Sal 0, Vince 2, Donnie 4; the fill lights sit between);
  the position (Vince -0.76 2.51 0, Sal 0 2.51 -0.76, Donnie 0.76 2.51 0); the target (Vince -0.88 1.03 0, Sal 0 1.03 -0.88,
  Donnie 0.88 1.03 0); and the three matrices that follow from position and target.
- The drawer as the library holds it: shadows on, type 1, auto update on; largest texture 32,768.
- So no setting read here marks Vince's map, or Donnie's, apart from Sal's. The cause stays UNKNOWN by name.

## (3) The steady frame, nothing asked of the drawer by the reader

Frames 22 to 120 at the seat, 99 frames a load; a frame's ms is from its first callback to the next frame's first callback.

Film, the frames as they are given to the page:

| size | middle ms (loads a, b, c) | worst ms (its frame) | the page's own work, middle ms |
|---|---|---|---|
| 512 | 69.2, 65.9, 69.6 | 211.9 (43), 350.6 (68), 228.6 (43) | 1.8, 1.8, 1.8 |
| 1024 | 69.9, 68.2, 68.3 | 207.8 (43), 210.4 (47), 261.3 (112) | 1.9, 1.9, 1.9 |
| 2048 | 71.3, 71.7, 72.3 | 248.1 (22), 253.7 (43), 220.3 (22) | 1.8, 1.9, 1.8 |

That middle is not the time of a picture. On film the page does the work of a picture in ONE frame of three: in every one of
the nine loads 33 of the 99 frames hold 20 ms or more of the page's own work and 64 to 66 hold under 3 ms. Film, from one
such picture's start to the next:

| size | middle ms (loads a, b, c) | worst ms | the page's own work in a picture, middle ms | pictures a second |
|---|---|---|---|---|
| 512 | 192.7, 201.2, 190.8 | 291.7, 394.3, 304.6 | 115.8, 122.0, 108.8 | 5.0, 4.6, 5.1 |
| 1024 | 199.8, 200.0, 196.1 | 277.5, 292.5, 349.5 | 117.3, 119.8, 118.1 | 4.8, 4.8, 4.6 |
| 2048 | 197.4, 213.7, 196.5 | 304.5, 338.6, 297.7 | 114.3, 130.8, 113.5 | 4.9, 4.6, 5.0 |

- The sizes are not apart by more than the loads of one size are: 512 reads 190.8 to 201.2 ms a picture, 1024 196.1 to
  200.0, 2048 196.5 to 213.7.
- The tenth read 207.6 ms a frame at 512 with the drawer asked at each frame's end; this is the same size of number.
- Why one frame of three: the game's own loop leaves a tick undone while its mark on the last picture is not yet answered
  by the drawer (src/capture/api.ts, the line `if (gl.getSyncParameter(liveFence, gl.SYNC_STATUS) === gl.UNSIGNALED) return;`).
  The line is there (MEASURED, read in src); that it is what makes the threes on the card is a reading, shown by no row.
- Frame 1 at the seat: 542.6 ms on the first load of the job, 245.4 to 348.9 ms on the other eight.

Rough, one load a size (no top map is made on rough, so the size changes nothing the drawer holds):

| size | middle ms | worst ms (its frame) | the page's own work, middle ms | frames a second |
|---|---|---|---|---|
| 512 | 16.6 | 73.4 (47) | 7.1 | 56.5 |
| 1024 | 16.7 | 52.0 (60) | 6.7 | 57.7 |
| 2048 | 16.7 | 79.4 (61) | 7.0 | 56.0 |

## (4) Each tier's reload on the card, three times

The reload row's own steps (seated 2 s, page.reload to the commit), written again in the tool; the row file was NOT run, no
row is retaken, neither row is called MET by this, and the bar of 5 s is not moved. One browser, film then rough; a fresh
browser each time.

| | film, s to the commit | rough, s to the commit |
|---|---|---|
| first | 0.327 | 0.120 |
| second | 0.271 | 0.070 |
| third | 0.592 | 0.070 |

Sit was offered 10.23, 10.56, 10.49 s after the address on film and 13.43, 5.17, 5.34 s on rough.
Beside it, the same steps by the same tool under the software drawer this morning (5:20:03 to 5:22:56 AM MT, the builder's
machine, no card): film 66.18 s, rough 4.75 s.

## What is not known from this

- The cause of the empty maps at 512: UNKNOWN by name. This job adds that it comes and goes between loads and that no
  setting read marks the empty maps out.
- Whether 1024 or 2048 can ever read empty on a fresh page: not seen in three loads each here nor in the tenth's two still
  loads each; the tenth's seated page, switched to 1024 from 512, had Sal's only 0. Three loads do not show never.
- Any other card, a headed browser, a headset: UNKNOWN, none read.
- The charge in credits: UNKNOWN.

## Files

card/eleven20.record.json (the job's own record); card/eleven.<load>.json, fifteen; card/tables.txt; tool/sum.py and
tool/tables.py (they made the tables from the files).
