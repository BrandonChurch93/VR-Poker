# B7816 2 (i): the make as it ran: the jaw patch's bounds and texels
# on each copy; the start's script, env and read tool, before the start

Written 11:18 AM MT, Dec 14, by Donnie's head's second builder. The make
ran once, 3.7 s, ended at 0 (tool and forecast at 1c2cb4117; sum
b7809_make.reads.json). No start yet. Pushed with b7809_start.sh,
b7809_env.sh and b7809.read.py BEFORE the start.

MISSES, first. F155 FELL twice: the jaw patch on film is 19,079
texels (I forecast 2,000 to 12,000), and on the rough copy the soft
edge reaches 438 of the under box's 3,526 texels (over 1 in 10; mean
weight 0.006). F145 stood on film (2.0 in 100 of the blotch's texels
clip, red alone) and fell on rough (0.2 in 100). His right jaw is
not painted (said in B7816_0). A __pycache__ of Dec 13 lies in the
tree's pipeline/mouth: not of this run (python -B), not touched.

WHAT WAS WRITTEN AND WHERE. Two scratch heads in memory, NOT placed:
/dev/shm/s1/b7809/donnie-head.film.scratch.glb (8,231,364 B, sha
7e75aed7) and donnie-head.rough.scratch.glb (3,964,904 B, sha
be5fdd6f). Read from the tree's heads (film db9ba1f1, rough
6d6ee6fb); the tree's status 0 lines. Every accessor the same as the
file's (117 of 117; 105 of 105); the other pictures' bytes the same;
no teeth point on a repainted texel.

THE JAW PATCH, on each copy (his left only; on his skull x 0.030 to
0.070, y -0.118 to -0.100).

- film (2048): its own texels 19,079; cols 1013 to 1221, rows 376
  to 497. With the soft edge (8 texels): 35,905; cols 987 to 1246,
  rows 350 to 521. Mean weight on its own 0.960. None is the cheek
  patch's.
- rough (1024): its own 3,270; cols 517 to 626, rows 125 to 164.
  With the soft edge (4 texels): 7,259; cols 505 to 638, rows 112
  to 176. Mean weight 0.972. None is the cheek patch's.

THE CHEEK PATCH (b7764's mask, both sides): film 166,108 texels
(243,483 with the edge); rough 19,859 (33,571). Mean weight on the
cheek box's texels 1.0 on both.

THE UNDER BOX (not painted): film 129 of 19,585 texels with a jaw
weight over 0 (mean 0.0001); rough 438 of 3,526 (mean 0.0061).

CLIPPED (a channel over 1.0 before the clip): film 0.0204 of the
blotch's texels, red alone, greatest 1.056; rough 0.0020, greatest
1.013. The jaw box: none. Under 5 in 100: the heads were written.

AS DECODED BACK, new over old by channel:
- cheek box: film 1.351, 1.650, 1.655; rough 1.350, 1.650, 1.649
  (the sum: 1.35, 1.65, 1.65).
- jaw box: film 0.858, 0.998, 1.009; rough 0.856, 1.000, 1.000
  (the sum: 0.85, 1, 1).
- under box: film 1.000, 1.000, 1.000; rough 0.999, 1.000, 1.000.
Film's jpeg written again moved 4,351 texels of weight 0, by 12
steps at the most (mean 0.0017).

F156 STOOD. F157 STOOD (3.7 s).

THE START, as granted by B7816 2. b7809_start.sh is b7764_start.sh
but for the folder, the env, the runs (ML film laugh, MRL rough
laugh, MF film rest, MR rough rest) and the gate, 4,850 MB for this
one start. The tool b7764_one_start_a_scratch_head.tool.mjs is not
changed; its stop stays 1,600 MB. Bound 420 s; no retry. Run as:
RUNS="ML MRL MF MR" BOUND=420 timeout 420 bash b7809_start.sh B7816

Before it, (iii): the approved pictures by sha256sum -c of their
own manifest, counted (15 OK wanted; no picture viewed); pgrep 0;
memory 4,850 MB or more; root 1,640 MB or more. Short of any: no
start; the reading is mailed.

After it: b7809.read.py (this push) by /dev/shm/s1/b7816_read.sh:
the twelve reads beside the sum's.

No bar MET. Nothing named, offered or laid.
