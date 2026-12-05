# Pass 42: the bought things joined on the rough tier (B656, B680)

Every picture and count here was made from a clean commit; the `.record.json` beside each names the full commit. The folders are named by the commit the page was built from, nothing else.

| Folder | Commit | What is in it |
| --- | --- | --- |
| `39c554f8/` | `39c554f89d78648ec13e1d44cf01ede9d46c16b2` | Rough tier, 1280x720, the takes `shop.<thing>` at frame 560 for the 18 things: the seat's still and the 3x picture aimed at the bought things, and the camera's draw lines. |
| `537bf160/` | `537bf160f363cab2b93647793b8f8d0774e4a866` | The camera alone with the flag `false` (the joined thing does not cast on rough): seat, 3x, draw lines. |
| `6b25ed20/` | `6b25ed20b158204a9ebda77b887b4ceb8149ce98` | The same 18 with the flag `true` (every bought thing casts): seat, 3x, the joiner's draw lines for each (`<thing>.drawlines.json`), `_summary.json` (made by `summ.py`), and the camera's film 3x picture from a fresh page. |
| `e7d1ee2a/many/` | `e7d1ee2a787b5f21c645387bf11f1fe68bf3fbbb` | Four and nine bought things in the room: the seat's still and the counts (`manybought.mjs`). |
| `e7d1ee2a/aimed/` | the same | The 3x pictures of the lighter, the flare and the bottle rocket taken with the camera aimed at the place the `39c554f8` record names (`--aim-at`). |

`git diff 6b25ed20 e7d1ee2a -- src tests config` is one file, `src/shop/ROUGH-THINGS.md`: the page of `e7d1ee2a` is built from the same code as `6b25ed20`.

## How each number was made

- Pictures: `pipeline/look/bench/shop_tools/seat3x.mjs --tier rough --preset shop.<thing> --frame 560 --aim things --size 1280x720` (`run17_pairs.sh`).
- The shop's line and the whole frame: `pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough --preset shop.<thing> --frame 560` (the joiner's tool, `run17_lines.sh`).
- Pixels that differ: `pairdiff.py <one.png> <other.png>` (a pixel differs when any of its four channels does; "step" is the largest difference in one channel, of 255). `summ.py` makes one row a thing.
- Four and nine: `pipeline/look/bench/shop_tools/manybought.mjs --tier rough --things <a,b,c> --gap 60 --rest 3600`. A thing's "alone" count is the frame with every other shape of the shop set aside by layers.

## The numbers

The tables are in `src/shop/ROUGH-THINGS.md`, sections "The camera, both ways", "The other seventeen", "Four and nine things in the room", "What two changes would save" and "The economy's line". Each row there is MEASURED from the files of this folder unless it says reckoned or STATED.

## What is not here yet

- The film pairs of the eighteen (3x, frame 560) at `39c554f8` and `e7d1ee2a`: being drawn; they go in `39c554f8/film/` and `e7d1ee2a/film/`.
- The pixel count of the glass's see-through wall not casting on rough (B680, 3b): not measured.
- Two pictures of one commit to read the one pixel at (254, 677): not taken.
