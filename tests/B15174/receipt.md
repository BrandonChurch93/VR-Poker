# B15174 · Authored cutter grip, both hands and both tiers

Pass at the configured static skin and thumb limits, not zero overlap. Clean b82f795ce930859a981e047fe197fcb2ad61ae08 (tree a0bfe78da8e3458ad2573dce7d5a62acbe01e07c), pushed before measuring. Only addition to L 77744960e84f712b58a7f8d3af8bb9789b1d02b8: tests/B15174/cutter.test.ts. Job 49923, 13 GiB free, estimate/cap 50/100 s, Vitest 4.1.12, 3.59 s, exit 0, 4/4 first try.

    node_modules/.bin/vitest run --project unit tests/B15174/cutter.test.ts --maxWorkers=1 --reporter=verbose --no-color

All distances mm. Pose from gripFor without search or adjustment, curls [0.6, 0.775, 0.48, 0.5, 0.5]. All clay vertices of public/models/hands/{left,right}-hand.{rough,film}.glb, excluding nails and cuff. Transform from wrist into the authored cutter frame. Compare to KINDS / PAD_FOUND box 60 × 6 × 30 and separately every triangle of table.thing.cigar-cutter in public/models/table/table_props.{rough,film}.glb, extent 68.8 × 6 × 31. No render, gameplay, activation or product change.

| Side / tier | Clay vertices | Triangles | Box inside / max depth | Metal inside / max nearest triangle | Pad to seat | Pad to metal | Index to metal |
|---|---:|---:|---:|---:|---:|---:|---:|
| Left rough | 6649 | 996 | 12 / 1.34977 | 13 / 1.49787 | 1.05804 | 0.00718 | 3.47265 |
| Right rough | 6723 | 996 | 7 / 1.42864 | 7 / 1.55612 | 1.25264 | 0.03377 | 3.54195 |
| Left film | 70694 | 1636 | 171 / 1.78995 | 184 / 2.04321 | 0.46538 | 0.00220 | 3.44288 |
| Right film | 70858 | 1636 | 161 / 1.69847 | 172 / 1.88474 | 0.43540 | 0.00065 | 3.45013 |

All interior metal vertices of the hand are thumb pad. Zero ambiguous winding counts. Nearest triangles can include internal surfaces of overlapping closed pieces; the whole cutter fits in a 6 mm slab, so the shortest exit from the union is bounded by 3 mm, under 4 mm. Nearest deformed thumb pad vertex to authored seat is within 8 mm. These are not the skeleton radius measurements of B15117. A 3.44–3.55 mm nearest index vertex gap merits visual inspection, not an invented cutter threshold. Vertex distances are not continuous triangle-to-triangle gaps, force closure or proof through moving pickup, use and release.
