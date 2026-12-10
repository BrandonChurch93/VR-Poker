# B5888 (3): the bars, written 7:56 AM MT after the reads by files and before the build. From the lead's word; none is mine to move.

The form (said to the lead in Report 350 at 7:52 AM MT; no word against it has come when this is written): in `sal-head.rough.glb` of bfa3d3fa
(blob f7e0655d, sha256 b59581fc..., 3,397,200 B) the shape `sal_laughUpperLip` is a sparse list of 496 rows (view 174 rows, view 175 values). Piece
rows 6479 and 6481 are added to it with the steps of the head rows they stand on (3378 and 3401), 498 rows. The 28 B this costs are taken from the
tail of view 171, which no accessor and no image reads, so views 172..175 lie earlier (172, 173, 174 by 28 B; 175 by 24 B) with the same content
and the file's length stays. The json text is changed only in: that list's count; views 171, 174, 175 lengths; views 172..175 offsets.

| bar | what is read | MET when |
|---|---|---|
| (R1) | rows 6479 and 6481 against head rows 3378 and 3401 at weight 1 of sal_laughUpperLip, read through the file's accessors | each 0.000 mm (the tip: 2.877 and 2.876 mm) |
| (R2) | every accessor of the file (all 5 shapes: rest places, every other attribute, triangles, all 70 shapes' steps, and any other accessor), read with its sparse list laid, against the tip's, bit for bit | 0 rows differ at rest; 0 rows differ in every other shape and every other accessor; in sal_laughUpperLip exactly rows 6479 and 6481 differ |
| (R3) | the file's length | at most 3,397,200 B |
| (R4) | draws: the file's counts of shapes, primitives, materials, nodes, textures, images, and every image's bytes, against the tip's | the same counts (5 primitives) and the same bytes: 0 draws added. The page's own count of draw calls is not printed by my draw tool; that is said, not read. |
| (R5) | my own test files for Sal's mouth, each alone, on bfa3d3fa and on the build. By rule: test files added by a commit of the first mouth's (subject begins "mouth") that name Sal: `tests/head.sal-b4038-laugh-lower-row.test.ts`, `tests/pipeline.mouth.bytes.test.ts` | no row red on the build that is not red on bfa3d3fa |
| (R6) | `npx tsc --noEmit` on the build's tree | exit 0 |

Said before the build, not bars:
- A forecast on (R5), by reading the test's text: the rough row of `head.sal-b4038-laugh-lower-row.test.ts` holds the file's sha256 against a record.
  If that row is green on bfa3d3fa it will be red on any changed file. I change no record ("and nothing else"); if so (R5) is NOT MET by that row
  and is said so.
- Two more test files are run as reads, each alone, outside the bar, because they read this shape or Sal's mouth as drawn and are not mine:
  `tests/head.sal-rough-upper-lip-flap.test.ts` (Sal's head's) and `tests/scene.sal.mouth-drawn.test.ts`. Their rows are said by name.
- The same two pairs stand 11.383 and 11.306 mm apart at weight 1 of mouthRollUpper on the tip; that is outside the lead's word and is not touched.
- No bar on the px. The two views of B5872 (3) are drawn again with the build in the head's place on the tip's page and counted in and outside the
  same box (close x 535..745, y 290..465; seat x 622..658, y 348..378) against the tip's stills 0b0cfdad... and 1d87003b... of stills/mouth1 b69d009e.
- ONE build. No second fit on a miss. Named to no one, placed nowhere.
