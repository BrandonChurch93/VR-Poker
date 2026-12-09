# B4971: the twelfth card job. The readings

Read Dec 9, 2026; job ended 6:13:44 AM MT (its own clock, 13:13:44 UTC); this file written 6:16 AM MT. Every line below is
MEASURED (the job ran, I read its returned files) unless it says STATED or UNKNOWN. Nothing here says a look is right.
Readings only: no file of the game touched, no size changed in src, no bar moved, no row retaken or changed.

Job: job-vrpoker-twelve21, one T4 (Tesla T4, driver 620.70.06), one submit. Seconds on the card: 370.6 (371.4 with its own
cleanup) of 900 allowed. The charge in credits: UNKNOWN. Drawer in every load:
ANGLE (NVIDIA, Vulkan 1.4.357 (NVIDIA Tesla T4 (0x00001EB8)), NVIDIA). Browser: Chromium of playwright-core's own install
(chromium-1255), through the launcher named by VRPOKER_BROWSER.
Question, written and pushed before the job: b4971/question.md (ad6b5d0a). Per-frame table: b4971/frames.txt. Returned files:
b4971/data/. The script that printed the tables: b4971/sum.py.

## (2) Twelve fresh seated film loads at 512 (nine on the cc39f475 folder, three on the 3608ae26 folder), one at 1024

px at 0 at seat frame 120, of 262,144 a map (S Sal, V Vince, D Donnie; E = 0 at every px, w = no px at 0; no map read in between):

| load | folder | S | V | D |
|---|---|---|---|---|
| film512a | cc39f475 | w | E | E |
| film512b | cc39f475 | w | w | w |
| film512c | cc39f475 | w | w | w |
| film512d | cc39f475 | w | E | E |
| film512e | cc39f475 | E | E | E |
| film512f | cc39f475 | E | E | E |
| film512g | cc39f475 | w | E | E |
| film512h | cc39f475 | w | E | w |
| film512i | cc39f475 | w | w | E |
| tip512a | 3608ae26 | w | w | w |
| tip512b | 3608ae26 | w | E | w |
| tip512c | 3608ae26 | w | w | w |
| film1024 (size set in the reader only) | cc39f475 | w | w | w |

cc39f475 folder, 512: 14 of 27 maps empty (Sal 2, Vince 6, Donnie 6); 2 of 9 loads without an empty map.
3608ae26 folder, 512: 1 of 9 maps empty; 2 of 3 loads without. 1024: 0 of 3 maps (one load; with the eleventh's three loads 0 of 12 maps).
Four loads at 1024 do not show never.

For each of the three lights, in EVERY one of the twelve 512 loads (and the same at 1024 but for the size), with or without an
empty map:
- The frame its map is first drawn: the map is made (texStorage2D DEPTH_COMPONENT24 512x512, attached as the framebuffer's
  depth), first cleared and first drawn in ONE frame, before the seat: seat frame -18, -19, -14, -15, -20, -18, -19, -12, -24
  (film512a to i), -9, -8, -22 (tip512a to c), -5 (film1024). All three lights and the lamp in the same frame of a load.
- The count of things drawn into it: in that frame and in every later frame with a call on it, 16 depth clears with the depth
  mask on, no scissor, to 1, and Sal 496, Vince 368, Donnie 480 draws with a count over 0 (6,097,200 / 5,032,320 / 5,026,032
  vertices), depth test on, depth mask on, depth function LEQUAL, viewport 0,0,512,512, no discard. Draws with a count of 0: 0.
  Draws or clears that cannot write depth: 0. Calls outside a frame's callback: 0. After that first frame the frames with calls
  are seat frames 1, 4, 6, 9, 12 ... 120 (40 to 42 frames with calls to 120, the first one counted; about one frame of three); in the frames between, no call on
  the map and no call of renderer.render (33 calls of renderer.render in a frame that has any). Every frame: frames.txt.
- The man's head at the first draw: his root in the scene and shown; his head mount there, shown, one child; head shapes
  [in the scene, shown, casting]: Sal 7, 7, 7; Vince 4, 4, 1; Donnie 6, 6, 4; each casting head shape carrying a shadow hook; body
  shapes Sal 10, Vince 8, Donnie 12, all shown, casting and hooked.
- needsUpdate and autoUpdate: at the first draw, at seat frame 21 and at seat frame 120: shadow.autoUpdate true,
  shadow.needsUpdate false, castShadow true, the light shown; renderer.shadowMap enabled, autoUpdate true, needsUpdate false, type 1.
- The framebuffer's depth attachment is the texture the library samples (by the page's own attach call, and by the drawer's answer
  at frame 120); attached once, never given room again, never deleted; framebuffer complete, 24 depth bits. No GL error was waiting
  when the reader first asked (frame 120). No fault in the reader.

**What differs at the first draw between the loads with an empty map and the loads without: nothing that the reader records.**
The page's calls on the three maps, their order, their state, the library's settings, the men and their heads are the same call
for call in all twelve 512 loads.

## B5010's line: the page did not write, or what is written does not come out

**What is written does not come out.** After everything asked at frame 120 was read, the reader cleared each map's depth to far
through the page's own framebuffer and read the texture, drew half of it at depth 0.5 and read again, let 12 frames go and read once
more:
- every map that was empty (15 of 15: 14 + 1): still 0 at every px after the reader's clear, still 0 at every px after the
  reader's half-draw, still 0 at every px at frame 132;
- every map that was not empty (21 of 21 at 512, 3 of 3 at 1024): far at every px after the clear; 131,328 far and 130,816 at
  8,388,608 after the half-draw (524,800 and 523,776 at 1024); no px at 0 at frame 132, the page's own picture back in it.
Which a map is (empty or not) did not change from frame 120 to frame 132 in any load; in the eleventh it did not change from 21 to
120. Whether it is fixed when the texture is made: UNKNOWN by this job (it reads no texture before frame 120).

## (3) The copy that reads only 0 at 512: the reading tool or the page

Sizes and formats, at 512 and at 1024 alike but for the size:
- the map's texture as the page gave it room: texStorage2D, internal format 0x81a6 (DEPTH_COMPONENT24), 512x512 (1024x1024);
- as the library holds it: map 512x512, image 512x512, type 1014 (UnsignedInt), format 1026 (Depth), compare 515, samples 0;
- as the drawer says of the framebuffer: complete, depth attachment a texture, 24 bits, unsigned normalized, and it is the sampled
  texture; colour attachment a texture, 8 red bits; no stencil;
- the copy's own picture: 512x512 (1024x1024), internal format 0x81a6, complete, depth attachment a texture, 24 bits, unsigned
  normalized. No GL error from any copy.
The copy's size and format are the texture's. The copy read against the texture, maps that were not empty:

| | (a) as before | (b) cleared, then copied | (e) from a framebuffer of the reader's on the same texture | (c) cleared to far, NOTHING copied |
|---|---|---|---|---|
| cc39f475, 512, 13 maps | equal 1, all 0: 12 | equal 3, all 0: 10 | equal 3, all 0: 10 | of all 27: far 7, all 0: 20 |
| 3608ae26, 512, 8 maps | equal 0, all 0: 8 | equal 0, all 0: 8 | equal 0, all 0: 8 | of all 9: far 0, all 0: 9 |
| 1024, 3 maps | equal 3 | equal 3 | equal 3 | far 3 |

(d) a picture of the reader's own of the map's kind and size, made at the stop by plain WebGL2 calls, cleared to far, half drawn,
read through its texture: at 512, 0 at every px in 10 of 12 loads (cc39f475 7 of 9, 3608ae26 3 of 3), as drawn in 2 (film512g,
film512i); at 1024, as drawn (1 of 1). Its copy into a cleared picture equals it in all 13.

One line: **neither a fault of the reading tool's size or format nor of the page: at 512 the reader's own fresh depth picture,
cleared to far and with nothing copied into it, itself reads 0 at every px (29 of 36), which is what the copy then shows; it is
the same thing that empties the maps, seen in a picture the page never touched.** At 1024 it was not seen (3 of 3, 1 of 1).
So an "empty" 512 depth picture on this drawer is one whose texture gives 0 whatever goes in through its framebuffer; it happens
to pictures made by plain calls as it does to the game's maps, more often to the reader's (made at frame 120) than to the game's
(made before the seat). The cause below the page stays UNKNOWN by name. Whether another drawer than this one (a player's own
browser and card) does it: UNKNOWN; under the software drawer here, one load, it did not (three maps whole, all five copies equal).

## (4) The two reload rows' file on the card, as written

tests/page.b3635-reload.test.ts at 3608ae26 (blob aa259338, the same blob at the joiner's later tip 09ad72e7), no line changed,
`npx vitest run --project browser tests/page.b3635-reload.test.ts --reporter=verbose --reporter=json --outputFile.json=/tmp/rowfile.json`,
once, in a git tree at 3608ae26 holding only the files the row needs (the rest of the commit not written out; git status there
before and after: only `?? dist`), dist built from 3608ae26 with the build's own stamp. Exit 0. 5 rows, 5 passed, 0 failed, 65.50 s.

| row | read | bar |
|---|---|---|
| B4837: the dist these rows read was built from the tree they run on | passed, 0.05 s | |
| film: the reload of a seated page is committed within 5 s | committed after 0.30 s; Sit offered 11.32 s after the address | 5 s |
| B4478 (2) beforeunload and pagehide, film | ended 0.004 s and 0.012 s after the ask; committed after 0.14 s (not judged there) | 0.25 s each |
| B4478 (2) beforeunload and pagehide, rough | ended 0.007 s and 0.013 s; committed after 0.08 s (not judged there) | 0.25 s each |
| B4561 (2) no shader program first built in the first six frames after the press | film 110 linked before, first built after: 0; rough 66 before, after: 0 | 0 |
| rough: the reload of a seated page is committed within 5 s | committed after 0.07 s; Sit offered 4.66 s after the address | 5 s |

This is one read on a card of the job's, not a card in the group's own run. Under the software drawer both reload rows stay
NOT MET by name; the bar 5 s is not moved; neither row is called MET.

## Beside the order

- The frames of these loads pass through the reader; their ms are not the eleventh's. Middle of seat frames 22 to 120:
  63.4 to 70.5 ms; the worst 198.1 to 231.6 ms (the frame with the picture's work).
- Under the software drawer here (tool check, one film load on the 3608ae26 folder, stopped after seat frame 2): three maps made,
  first cleared and first drawn 2 frames before the seat; the same counts a frame with calls (16; 496 / 368 / 480); no px at 0.
