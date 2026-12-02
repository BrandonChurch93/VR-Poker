# The dark speck at Sal's mouth corner: a proof for the head's owner, page side

The seventh look builder, Dec 2, 2026, 4:25 PM MT. MEASURED by me unless it says STATED. Nothing of the head or of
another owner's folder is changed: the normals were made again on the page, in a scratch copy, for one still.

## A worse number first

With the normals made again from the moved points the corner's box holds MORE dark pixels, not fewer.

| still | box | L* under 70 | under 60 | under 50 | under 40 | darkest L* | mean L* |
| --- | --- | --- | --- | --- | --- | --- | --- |
| mouthSmileRight 1, as it is (the file's rest normals) | 100 by 45 at 275,925 (4,500 px) | 705 | 310 | 102 | 21 | 29.4 | 77.5 |
| mouthSmileRight 1, normals made again | the same box | 2,394 | 1,263 | 326 | 178 | 13.6 | 67.2 |
| as it is, the small speck alone | 30 by 25 at 285,935 (750 px) | 10 | 4 | 0 | 0 | 51.4 | 81.9 |
| normals made again, the small speck alone | the same box | 255 | 22 | 4 | 0 | 43.4 | 72.6 |
| as it is, the end of the lips' line | 30 by 25 at 330,938 (750 px) | 258 | 116 | 19 | 2 | 34.8 | 71.0 |
| normals made again, the end of the lips' line | the same box | 748 | 634 | 184 | 73 | 14.1 | 53.0 |

`corner.pair.png`: the box 100 by 45 at 275,925 of each still at 4 times, nearest pixel (`corner.py`).

## How it was made

- The scene's bench page in a scratch copy (see EYES-POINT.md, "What was built from"): world `ca031f94`, head
  `agent/blender-look` 36f82adc (film), body `agent/blender-sal` 8f5a3509, scene 6e11de5e. Film tier, lamp 1,
  neon 1, performance `rest`, the camera the player's eye (0, 1.2, 0.898) aimed between his eyeballs, 10.42 degrees,
  1280 by 1280. The corner is his right one: the picture's left.
- `node out/work/eyes7/shoot.mjs --to DIR --shots "sm1:1:sm1,sm1n:1:sm1n"` (`scratch/shoot.mjs`, `scratch/trials.mjs`).
- `sm1`: after the man is posed and before he is drawn, the head's shape `mouthSmileRight` is set to 1 on top of
  the rest face (9 shapes are on in all). The cigar keeps its rest place (the page's face was not asked to ride it).
- `sm1n`: the same, and the head's normals are made again: for every point, the file's own normal plus (the
  normal worked out from the moved points less the normal worked out from the rest points), made one long. The
  worked-out normal is the sum of the triangles' own normals (by area) over every point at one place (17,777
  points at 17,047 places), so the file's own seams stay as they are and at rest nothing changes.
- Read from the file: the head's 68 shapes carry `POSITION` alone, no normals. The worked-out normals at rest
  against the file's own: mean cosine 0.994, none turned over (so the sign is right).
- On the page: 6,795 of the 17,777 normals turned by more than 1 degree; the most by 153.5 degrees.

## What it says, and what it does not

- MEASURED: the small speck (about 297,947) is in both stills. Making the normals again does not take it away.
- MEASURED: at the end of the lips' line the made-again normals give a darker patch (darkest L* 14.1 against 34.8).
- STATED, not proven here: a normal that turns by 153.5 degrees means the moved skin folds over itself there. If
  so, the dark is the moved shape's own fold, lit truly, and the mend is in the shape's points, not in normals.
  Which triangles fold was not listed: the file's shapes are stored sparse and I did not read them outside the page.
- Not measured: any other shape, any other light, the rough head.
