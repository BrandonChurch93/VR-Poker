# B5085: the fifteenth card job. The question and the bars, written before the draw

Written 12:32 PM MT, Wednesday 9 December 2026, before the submit. Outside the repo; no file of the game is touched, no size
is changed in src, no bar of any row moves. ONE T4, ONE submit, never resubmitted, the function's own limit 900 s, its
seconds printed on the card.

## The question (the lead's)

Frames in a row of the same hand on gl-egl, taken by the same call the film's recorder will make, on two fresh loads,
30 frames at the least inside the 900 s.

## The call

The film's recorder is tools/clip.mjs. After the take is made and loaded (makeTake, loadTake) it draws frame i by
`window.vrPoker.still(view, i)` and writes the PNG it gets back (clip.mjs line 582 in the job's folder; on the mend
35f96926, not joined, the same call stands inside clip.mjs's one `stillOf(page, view, i)`). The job makes that call, with
view room.v1, for i = 33 to 62 (30 frames; frame 33 is the frame of the fourteenth job, sha256 ed2c7abe9d52 on gl-egl
and f98754ff7a5c on software). The job does not run clip.mjs itself: no ffmpeg, no chunks, no file of the recorder's.
The job's folder (cc39f475) does not hold the mend of B5093: its still() does not throw on a lost context. So the job
reads the context itself after every frame (bar G); a frame whose context reads lost is RED there, not thrown.
MEASURED on my machine, software, rough 640x360: frames 33 to 62 of this hand are 30 different pictures.
MEASURED on my machine, software, film 480x270, the job's folder, frame 33: the job's tool and clip.mjs's stillOf give
the same bytes (sha256 2de71e278ca2 both), and the tool's reader put in or left out gives the same bytes (read on the
join's tip's folder, 3b967a1f71ad both). The tool there: 2 frames in a row, the gate GREEN on both, the context not lost,
41.74 s the first frame and 21.95 s the second.

## What the job does

The folder of cc39f475 (the file jobs 8 to 14 read), chromium-1255 for every load, the launcher of the tree started
through gpu/row/chrome-card2.sh, a fresh film page (mode=capture, tier=film, 2720x1530, preset hand.before-draw,
seed 1987). Tool: b5085/fifteenth.mjs with the tenth job's reader, not a line of it changed (b4921/tenth.page.js).

| load | flags | frames |
|---|---|---|
| eglA | the launcher's two software flags taken out, `--use-angle=gl-egl --enable-gpu` put in | 33 to 62, the three top maps read after EVERY frame |
| eglB | the same, a second fresh load | the same |
| soft | the launcher's flags as they stand (the software drawer) | 62, then 33 if its seconds are left |

Each frame prints its sha256, the seconds of the call, the three maps (px at 0, at far, between) and whether the
drawer's context is lost. Each load prints the drawer's name and the END of its browser's start line.

## Bars, written now

G, the gate of Phase 8: on eglA and on eglB, after EVERY one of the 30 frames, each of the three top lights' maps holds
at least one px that is not 0, and the context is not lost. One frame with a map only 0, a map not read, or the context
lost: RED by name, with the frame's number.

N: eglA and eglB print a drawer that is neither Vulkan nor SwiftShader; soft prints SwiftShader. Otherwise NOT READ.

T, thirty: each gl-egl load takes all 30 frames inside its seconds. Fewer: NOT MET by name, the count said.

R, the same on both loads: each of the 30 frames has the same sha256 on eglA and on eglB. Any frame apart: RED, its
number said. Beside it, a reading: how many different pictures the 30 are (a hand that stands still would give one; then
"in a row" says little, and that is said).

D, against software, the numbers the lead took in B5079 (at most 41,616 px apart over 8, at most 4,162 over 32, no cell
of the 144 with more than 2,890 px over 8): frame 33 of eglA against software's frame 33, and frame 62 of eglA against
software's frame 62. Each MET or NOT MET by name. Frame 33's software still is the job's own if its seconds allow, else
my machine's (f98754ff7a5c, byte for byte the fourteenth job's own), named so. If software's frame 62 does not come back
inside the seconds, D on the last frame is NOT READ by name and nothing is put in its place.

Seconds: each frame's seconds printed (the first, the least and the most of the rest, the sum), on both loads.
The charge: printed if the card prints one; else UNKNOWN.

## What this job does not say

Thirty frames of one hand on two loads do not show never. The recorder's own run (its chunks, its ffmpeg, its
resume) is not read here. Whether a frame taken while the context is lost can pass for a drawn one is the matter of
B5071 (2), a row of its own.
