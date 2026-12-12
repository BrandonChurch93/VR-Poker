# B6631 (4): the result of the one own-program trace draw of c3

Written at 6:50 PM MT, Dec 11 (the clock, read as this file was written), after the read, from the prints kept beside
this paper (out/ and out/draw/). The words and the forecast were pushed before any tool at c24b246b0. This paper is
pushed on the lead's word B6649 (a). It is offered to no one. No src line changed. No bar is moved or reworded.

The draw rests on the page's own camera. No line of this paper rests on my made eye.

## Misses, first

1. Forecast (w2) FELL in one part: the renderer's count of programs read 59 in the first plain still, 60 in the own
   pane and 60 in the plain again. The cause is NOT READ. The head's own program did not change (below).
2. The hook's 13,006 characters were not read, as the words say. The glow was not exact: 6,545 px in the head's box
   read over full white in a colour, by one step at the most ((240, 220, 220) is the greatest).
3. By file I read no further than two lines of the table's draw for the stacks and the glass.
4. The own pane's still went to stills/mouth1 (94037d3f) on the house rule of a picture with each report.

## What ran

mk_b6631.py made tracedraw_b6631.mjs (sha256 begins 2f2813e9ead14a4b) from tracedraw_b6596.mjs (4f66cced53633253);
node --check gave exit 0. The scratch clone went to the tip 0743e0b4, the ONE draw ran, and the clone went back to
d3a519d4. One process. Root stood at 2,008 MB before and after.

## MEASURED (out/draw/log.txt, out/draw/print.json, out/read.out)

- Frame 0 was timed first: 12.25 s; the run forecast by it 660 s against a limit of 900 s. The run took 240 s, exit 0.
- The instant: frame 46, tick 92, jaw 0.35537.
- The plain still's sha256 begins f36f01080fceefe5, the same bytes as b6374's and b6596's. The plain again holds the
  same bytes. The head's weights were unchanged.
- The head's draw was seen 1 time in each of the three stills. The material at the draw was the head's own object in
  each. The program's id was 10, its name clay_head and its cache key's sum 2898631944 (13,298 characters) in each.
  The material's version was 1 before, at the draw and after.
- In the own pane, at the draw: colour 000000, emissive ffffff, index count 20,385 (6,795 triangles). The head's draw
  was the first call of that render. After the still: the index back, colour ffffff and emissive 000000 back.
- The scene holds no fog and no environment. The head's material: vertexColors true, toneMapped true, no envMap.
- Alone: 140 drawn things were left out by layer; after the still 0 of 140 were found with a layer on.
  0 px are not black outside the head's box (x 380 to 639, y 340 to 639); pane A of b6596 held 88,103.
  Every px not black lies in x 427 to 601, y 374 to 601: 25,565 px. The box's own border holds 0 px not black.
- The own pane's sha256 begins c8e1404b00fe49bb (out/draw/stills.sha256).

The kinds: BLACK if all three colours are 0; FULL if each colour is at or over (239, 219, 219); UNDER otherwise.

| c3 cell | own pane | pane A of b6596 | not FULL in the 7 x 7 about it, own pane |
|---|---|---|---|
| (497, 527) | (239, 219, 219) FULL | (239, 219, 219) FULL | 4 (to its lower right) |
| (502, 562) | (239, 219, 219) FULL | (239, 219, 219) FULL | 0 |
| (528, 556) | (239, 219, 219) FULL | (239, 219, 219) FULL | 0 |
| (529, 526) | (239, 219, 219) FULL | (239, 219, 219) FULL | 0 |

| box | own pane: BLACK, UNDER, FULL | pane A: BLACK, UNDER, FULL | px of another kind |
|---|---|---|---|
| the head's (x 380 to 639, y 340 to 639) | 52,435, 964, 24,601 | 52,435, 964, 24,601 | 0 |
| the mouth's (x 467 to 559, y 496 to 592) | 1,117, 167, 7,737 | 1,117, 167, 7,737 | 0 |

Px of another value, own pane against pane A: 6,860 in the head's box, 267 in the mouth's box. The head's box of the
own pane holds 24 values; (239, 219, 219) at 18,056 px, (240, 220, 220) at 3,441, (239, 220, 219) at 2,692.

## The forecast against the draw

(w1) HELD: 0 px outside the box; the border black; 0 things with a layer on.
(w2) FELL in the programs' count alone (59, 60, 60). Its other parts HELD: 1 call in each still, the head's own
     material object, one program id, one cache key sum, one material version, colour 000000 and emissive ffffff.
(w3) HELD: all four cells FULL.
(w4) HELD: 0 px black in one pane and not in the other; 0 px of another kind (forecast: no more than 60).
(w5) HELD: frame 0 12.25 s; the run 240 s; exit 0.
(w6) HELD.

## What it says

MEASURED: at c3 the head's own program lays the skin's corners where the flat program did, px for px by kind. The
skin's cover is whole at the four cells under both programs. The limit named in RESULT_b6596.md (a flat material's
program, not the head's own) is answered for c3.

UNKNOWN: why a part's paint shows at those px in the page's painted stills.

My reasoning, not measured: if the skin covers all 4 samples of a px and a part's paint still shows there, the part
passes the depth test against the skin at some sample. That points at depth and not at cover.

By file, why b6596's panes were not alone: WORDS_b6631.md, its first section.

## Not pushed here

The three stills of the draw stay under /dev/shm/mi/b6631/draw. The own pane alone is on stills/mouth1 at 94037d3f
as stills/mouth1/b6631_c3_own.png (1080 x 1080, no scale, no filter, 38,945 B).
