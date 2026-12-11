# The thread's colour at frames 833 and 1500 (ruling B5943 (6)); written 17:24 MT, Dec 10

Hands' builder (hands_unit_twentyfive). On ad2d9f1ee8b7127a2991735405909344eecc3fc0, 0 changed. A draw of the
standing commit as it stands (nothing fed from /tmp), read by a tool. Nothing is built, no bar is moved, no row is
moved, no bar is called MET. Scripted hands alone; what a tracked hand does is UNKNOWN. No picture is pushed.

## What was drawn (st3f.sh; t_st3f_runs.txt): MEASURED

Seed 1987, the seat's whole still, 2720 x 1530: rough at frames 400, 833 and 1500, film at 833 and 1500. Each exit 0,
tree 0 changed, one render process at a time (28 s a rough still, 203 and 205 s a film still).
Control, the same draw twice: frame 400 rough laid px by px on this noon's still (st400e.sh): 0 px differ.

## The measure (thread_colour_line.py)

thread_colour_bars.py's own: the thread is the median of the 3 in 100 px with the highest red less blue, the cloth the
median of all the px taken; (T1) the thread's luma over its cloth's 1.37 to 1.61; (T2) hue 0 to 21, saturation 0.27 to
0.44, red over green 1.34 to 1.40, green over blue 1.00 to 1.27. That tool reads a box set by hand for frame 400. For
the other frames the same measure is taken on a band 14 to 52 px above the hem's seen edge, the edge found by column;
at frame 400 that is the box's own place (the box lies 10 to 48 px above the pinned line, the pinned line 3 to 4 px
above the seen edge). Right cuff, the 45 to 50 columns to the right of the placket, as the box.

Controls on the measure, MEASURED at frame 400:
- rough: the band reads T1 1.392, hue 4.6, saturation 0.302, red over green 1.387, green over blue 1.033: the box's
  read to three places.
- film: the band reads T1 1.416 where the box read 1.442; the colour's four are the same to three places. The found
  edge lies 1 px lower on film (4.5 against 3.5 px under the pinned line), so the band holds one more row of px by
  the pale lip. The tool and the box differ by 0.026 on film.
- The measure's own step: the medians are whole steps of 255. One step in the cloth's green moves T1 by 0.020 on
  rough and 0.019 on film; one step in the thread's green by 0.015 and 0.014.
- Each band looked at by me on a picture of what was taken, and counted: 0 px of felt, wood or button in the six.

## Red first

1. MEASURED: the room on rough is small and depends on where the band lies. With the band 4 px nearer the hem's edge
   rough reads T1 1.337 at frame 400 and 1.359 at 833, under 1.37 by 0.033 and 0.011, and 1.371 at 1500. The thread's
   own colour does not move (86 or 87, 62 or 63, 60 or 61 at every place); the cloth's median does, as the band takes
   in more of the pale lip. Film reads inside at all three places of the band at all three frames.
2. MEASURED: a wider window is not a clean read with this tool. Laid over the placket (t_thread_frames_wide.txt) the
   band takes in px of the button's rim at all three frames, seen on the picture of what was taken; moved 4 px up it
   reads the button (T1 0.73 to 0.82). The wide numbers in my 5:15 PM mail (rough 1.360, film 1.429) were read on
   such a window before I had looked at what it held; I take them back as a read of the thread.
3. STATED from this noon's read (THREAD_READ.md), not read again: the thread's own luma 64.5 to 74.2 against the
   copies' 103 to 135, with its cloth's; the cloth's luma is the light builder's row.

## The read (t_thread_frames.txt): MEASURED

| tier, frame | T1 as the band lies | 4 px down | 4 px up | hue | saturation | red over green | green over blue | thread | cloth |
|---|---|---|---|---|---|---|---|---|---|
| rough 400 | 1.392 | 1.337 | 1.416 | 4.6 | 0.302 | 1.387 | 1.033 | 86, 62, 60 | 44, 48, 61 |
| rough 833 | 1.409 | 1.359 | 1.437 | 4.6 | 0.299 | 1.381 | 1.033 | 87, 63, 61 | 45, 48, 60 |
| rough 1500 | 1.429 | 1.371 | 1.431 | 6.9 | 0.302 | 1.365 | 1.050 | 86, 63, 60 | 44, 47, 61 |
| film 400 | 1.416 | 1.395 | 1.444 | 4.4 | 0.287 | 1.362 | 1.030 | 94, 69, 67 | 49, 52, 66 |
| film 833 | 1.416 | 1.395 | 1.416 | 4.4 | 0.287 | 1.362 | 1.030 | 94, 69, 67 | 49, 52, 66 |
| film 1500 | 1.416 | 1.388 | 1.406 | 4.4 | 0.287 | 1.362 | 1.030 | 94, 69, 67 | 49, 52, 66 |
| bars | 1.37 to 1.61 | | | 0 to 21 | 0.27 to 0.44 | 1.34 to 1.40 | 1.00 to 1.27 | | |

- As the band lies (the box's own place): T1 and the colour's four read inside their bars at frames 833 and 1500 on
  both tiers, as at 400. The least room in T1: rough 400, 0.022; rough 833, 0.039; film, 0.046.
- The three film rows read the same medians at the three frames (whole steps of 255); the three stills differ from
  each other in over 4,000,000 px, so they are three draws.
- The left cuff at frames 833 and 1500: not read; UNKNOWN.

## What this does and does not say

- It says the thread's colour on the right cuff does not move with the frame on either tier, and that T1's room on
  rough is one to two steps of the measure.
- It does not say the row is MET: the bars' own tool is the box at frame 400; the band is my reading of the same
  place at other frames. The lead rules.
- It does not read the hem's rim or the tiers' gap again.
