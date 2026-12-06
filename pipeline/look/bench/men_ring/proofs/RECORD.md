# The ring's proofs (B1440 (2), (3)): record

Derived pictures and counts. Nothing here is approved art. Written 5:42 AM MT, Dec 6, 2026.

- CODE COMMIT: 8f049ef102e6b0284235d07bef5180c7be7cbf89 (agent/rough-bodies).
- DRAWN FROM: local scratch 3657f8979aac6acbd865925d704c9f491d8f474b, never pushed: a merge whose parents are the
  heads' merge 17, 94c822649be89094d994a1ae54de69f40b89ea72, and 8f049ef1. Each still's own `.record.json` names
  that commit, its two parents and `filesThatDifferFromTheCommit: 0`, the head's and the body's sha256, the camera
  (the seat: 0, 1.25, 0.898 to 0.827, 1.205, 0, fov 17, 1280x720) and the pose.
- REBUILD: on that merge, `bash pipeline/look/bench/men_ring/probe.sh ringp`; counts
  `python3 pipeline/look/bench/men_ring/wedge.py DUMP STILLS_PREFIX RIB` (the calls are in wedge.counts.txt).

## Files

- `donnie-head.{rough,film}.{rest,laugh,you,sal,cards}.png` : the ten stills, PNG because px are counted in them.
- `board.{rough,film}.jpg` : JPEG q90, the five poses cropped (380, 380 to 980, 700); left the body of c568e9de
  on the same heads (scratch 6c5c874e), right this commit's.
- `wedge.counts.txt` : the tool's lines, after and before.

## MEASURED

Px whose first-met triangle is the collar's inside wall (before -> after), poses rest, laugh, You, Sal, level:
- rough: 14, 90, 2025, 1014, 1332 -> 0, 0, 0, 0, 0
- film: 45, 134, 1822, 1091, 1227 -> 0, 0, 0, 0, 0

The ten stills are the same px for px (0 px differ) as the trial's stills the under-32 counts of the commit's
message were read from (trial body byte-same as the committed files).

tests/men.neckseen.test.ts on the scratch (the merge's own head; the test's own raster, 720 px high window):
- rough: rest head 77,150 px, wedge 0, bare 0; laugh 77,368, 0, 0; You 68,863, 0, 0; Sal 76,863, 0, 0
- film: rest 77,045, 0, 0; laugh 77,352, 0, 0; You 70,863, 0, 0; Sal 77,045, 0, 0
- the same scratch with the body files of c568e9de laid over (not committed): wedge rough 16, 91, 2094, 1020;
  film 43, 134, 1891, 1121: the test fails there.

## What differs, worst first

1. The collar's outside has more px under 32 than before (film Sal 390 -> 5,722 of about 12,400; rough Sal
   4,057 -> 8,627). Cause UNKNOWN (the wall leans out 8 to 13 degrees at its top; it stands under the chin).
2. The pale band along the collar's top edge of the near side, seen before in Sal and the level pose, is not
   seen after.
3. At You the collar's far end is seen beside the neck as a dark upright shape (2,143 px rough, 2,430 film;
   before 2,440 and 2,678 with the wall's inside behind it).
4. At rest and the laugh the jaw passes through the collar's top front (not counted by a tool).
