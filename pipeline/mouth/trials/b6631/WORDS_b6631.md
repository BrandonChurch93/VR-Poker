# B6631 (4): the words and the forecast, before any tool

Written at 5:38 PM MT, Dec 11 (the clock, read as this file was written), before the drawer is made and before anything
is drawn. On the lead's word B6631 (4): "YES, once: the skin's triangles alone, drawn by the head's own material and
its own program, made to glow white for the one still, all else off." One process. No src line. No bar is moved or
reworded; what follows is a forecast, not a bar. Offered to no one.

## By file, no draw: why the caption's panel and the stacks stayed on in b6596's panes

READ at the tip 0743e0b4:
- src/capture/api.ts, lines 785 to 805 and 353 to 395: the page's still() calls the game's draw, and the game's draw
  runs every system's draw() (g.draw, line 369) BEFORE it renders the one scene (sampler.render, line 375).
- src/ui/words3d.ts, line 463 (body.visible = true), and src/ui/roughbatch.ts, lines 384 and 795
  (mesh.visible = ... > 0): the words' draw switches the caption's sheet and body on in each draw while a line is said.
- src/scenes/table/draw.ts, lines 1975 (obj.visible = true) and 2112 (m.mesh.visible = m.count() > 0): the table's
  draw switches its things on in each draw.
So b6596's drawer switched 126 things off, then still() ran those draws, and the things those draws own came on again
before the render. That is the cause as READ by file; it was not tried by a draw. Which lines own the stacks and the
glass among the table's things I did not read further than the two lines named.

The line of mine that leaves them out: each drawn thing's LAYER is set to none (layers.mask = 0) for the one still
and put back after it. A grep of the tip's src finds a layer written in one place alone, src/capture/gamescene.ts
lines 148 to 157 (the page's own count of draws, which is not on the still's path), and that place's own note says a
shape is left out "by its layer, not by hiding it". The camera's layers are not changed. Lights are not drawn things
and are left as they are, so the head's program keeps its lights.

## What is made and run, one call at a time, each print kept as a file under /dev/shm/mi/b6631

1. mk_b6631.py makes tracedraw_b6631.mjs from tracedraw_b6596.mjs (sha256 4f66cced53633253) by whole lines; then
   node --check of it. Neither draws.
2. chain_b6232.sh tip (the scratch clone to the tip), chain_b6631.sh draw (the ONE draw), chain_b6232.sh back.
3. read_b6631.py reads the pane beside pane A of b6596 (sha256 b4cbb16af81aa223).

The drawer against tracedraw_b6596.mjs, every change:
- ONE pane, "own", in place of panes A and B. No pane mesh, no flat material, no black box.
- For that one still the head's OWN mesh is drawn with its OWN material object. The index of the head's geometry is
  swapped to the 6,795 triangles wholly of part 0 (skin) and put back after the still.
- The glow: on the head's material, colour 000000, emissive ffffff at 1, roughness 1, metalness 0, envMapIntensity 0,
  set before the still and again in the head's onBeforeRender, and put back after. These are uniforms; needsUpdate is
  not set, so no new program is asked for. If the scene holds a fog its near and far (or density) are set so it adds
  nothing for the still, and put back; the fog itself stays, so the program's fog switch does not change.
- Every other drawn thing under the scene (mesh, line, points, sprite) is left out by its layer, as above. The
  background is set black for the still and put back.
- The head's onBeforeRender and onAfterRender are wrapped for all three stills (plain, own, plain again) and print:
  the calls, the index count at the draw, whether the material at the draw is the head's own object, the colour and
  emissive at the draw, the material's version, the program's id, name and a sum of its cache key, and the count of
  the renderer's programs.
- As before: frame 0 timed first, a line every 25 frames, the drawer stops itself over a forecast of 900 s; the
  instant must be frame 46, tick 92, jaw 0.35537; the page's own 4 samples; the plain still before and again after.

## The limits, said before

- The glow is not exact. With colour 000000 the lit colour falls away, but the lamps' gloss on the skin (the
  material's own 0.04) and whatever the hook of lights.ts adds that does not ride on the colour stay. So a px wholly
  of skin reads at or over pane A's full white (239, 219, 219), and a px of 3 of 4 samples can read over pane A's
  (228, 209, 209). The reader calls a px FULL if each colour is at or over (239, 219, 219), BLACK if all are 0, UNDER
  otherwise. If the added light is more than a third of the glow, a px of 3 of 4 samples can read FULL; the reader
  prints the box's values so that this can be seen. I did not read the hook's 13,006 characters for it.
- The 451 triangles that hold corners of more than one part are not drawn, as in pane A.
- One eye (c3), one instant. c2's and c4's cells are not drawn.
- The draw rests on the page's own camera. No line here rests on my made eye.

## Forecast

(w1) ALONE: 0 px not black outside the head's box (x 380 to 639, y 340 to 639); pane A held 88,103. The box's own
     border all black. No drawn thing under the scene is found with a layer on after the still, other than the head.
(w2) OWN PROGRAM: the head's draw is seen 1 time in each still; the material at the draw is the head's own object;
     the program's id and its cache key's sum are the same in the plain, the own and the plain again; the count of the
     renderer's programs is the same in the three; the material's version is the same before and after; at the draw
     the colour reads 000000 and the emissive ffffff.
(w3) THE FOUR CELLS: (497, 527), (502, 562), (528, 556) and (529, 526) each read FULL in the own pane, as in pane A.
     That is: I forecast that the head's own program lays the skin's corners where the flat program did.
(w4) THE OUTLINE: in the head's box, 0 px are black in one pane and not black in the other (own against pane A).
     Px of another kind in all (BLACK, UNDER, FULL): no more than 60. Px of another value: more, not forecast.
(w5) THE TIME: frame 0 no more than 15 s; the run no more than 300 s; exit 0.
(w6) AS IT STOOD: the plain still's sha256 begins f36f01080fceefe5; the plain again holds the same bytes; the head's
     weights unchanged; the index back; the colour and emissive back.

If (w3) falls, the head's own program lays skin otherwise than the flat one at those px, and that is where the cause
is looked for next. If (w3) holds, the cause is not the skin's cover under either program, and stays UNKNOWN.

## Stops

No start under root 1,500 MB, memory 1,500 MB or over load 4. Stop and mail at once on root under 1,500 MB, on a
drawer's exit other than 0, or on a red not forecast here. No second run without the lead's word.
