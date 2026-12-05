# A knock or a take: the grid, before and after (ruling B357, part B)

The tool: `npx tsx pipeline/look/bench/hands_tools/knock_grid.ts --out <file>` (about 70 seconds; seed 14).

The grid: the player's two resting boxes (x 0.07 to 0.21 either side, z 0.30 to 0.60), a spot every 2 cm:
8 by 16 spots a box, 256 spots. 166 of them are on the felt, the rest on the rail or past the table's edge.
The table is picture T, set once. The hand starts at rest and is carried over 8 to 13 ticks (1.15 seconds a metre,
eased at both ends) to 6 cm over the spot, then strikes 1 cm into the felt in 5 ticks (0.84 m/s).

Four ways of making the fist: `longBefore` (made at rest, kept half a second), `before` (made at rest, carried at
once), `at` (made over the spot), `during` (the fingers close as the hand comes down: close and strike in one move).

Three ways of taking the thing nearest the spot on purpose, from over the same spot: `stopThenClose`,
`closeArriving`, `closeAsItLands`.

| | rule before | rule mended |
|---|---|---|
| a knocking fist takes a thing instead: longBefore | 0 of 256 | 0 of 256 |
| before | 86 | 3 |
| at | 95 | 3 |
| during | 91 (and 4 more took a thing and knocked) | 0 |
| a hand closing on the nearest thing takes it: stopThenClose | 203 of 256 | 234 |
| closeArriving | 234 | 234 |
| closeAsItLands | 234 | 234 |

What is left after the mend, all the right hand and the player's own glass:

- `before` at (0.19, 0.30), (0.21, 0.30), (0.21, 0.32): the spot is 16.6 mm, 0.6 mm and -9.9 mm from the glass's
  edge (the last is inside its round). The fresh fist is carried over the glass's top and takes it in the carry.
- `at` at (0.21, 0.30), (0.21, 0.32), (0.21, 0.34): 0.6 mm, -9.9 mm, -8.5 mm from its edge. The hand stops with its
  palm 12 mm over the rim and closes there.

The takes that fail under both rules: 19 spots whose nearest thing is a chip stack (the hand takes a neighbouring
stack), and 3 spots beside the glass, (0.17, 0.30), (0.17, 0.32), (0.19, 0.30) (before: the whiskey bottle or
nothing; mended: nothing).

Each file has its `.record.json`. The mended file is from a clean scratch merge with the join; the file of the rule
before is from a copy of an earlier scratch merge and is not from a clean commit.
