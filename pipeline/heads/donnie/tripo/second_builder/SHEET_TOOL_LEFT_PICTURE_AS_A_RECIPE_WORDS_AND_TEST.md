# A sheet tool that cannot hold px of an approved picture: words, and a test on scratch (5:14 AM MT, Dec 11; the second builder)

Why: B5986 (2) as B6164 (3), (4) restate it: no copy of an approved picture goes into any commit; beside a sheet the left
picture goes to the clerk as a recipe (the picture's name and the box), never as px. The sheet tools here pasted the /tmp
copy of F3 at the left of each row; m524's left column stood so in aa2024eda (my miss).

What: sheet_rows_by_an_even_lot_left_picture_as_a_recipe.py, a NEW file; the older sheet tools behind the sheets already out
are not changed. As the tool before it (even lot, null rows, a row again, a pair turned, key, record), with one change: a
row's left picture is never opened and never drawn. It is given as {"picture": NAME, "box": [..], "says": ".."}; the sheet
holds the cells of the lot alone; --recipe writes the text for the clerk's MAIL (per row: the picture's name, its box, the
cell's px size). The tool stops if a left holds a file, or if a cell's still lies under references/approved or /tmp/ap.

What it is NOT: no sheet is made for anyone by this; no question is worded; nothing is named, offered or placed. How the
clerk lays the named picture beside the sheet for the readers is the clerk's and the lead's.

Test (job 1240, on scratch; the test sheet, its key and its record stay on /dev/shm and go to no one). Forecast BEFORE it:
1. the ear sheet's rows with recipes: exit 0; a recipe of 12 rows, each naming "VR Poker - R4 F3 - 2400x1792.png";
2. a left that holds a file: the tool stops, no sheet written;
3. a cell that is the /tmp copy: the tool stops, no sheet written;
4. px of the /tmp copy of F3 in the test sheet at 1 to 1: 0 blocks found.

## 5:15 AM MT, Dec 11: job 1240 read (3 s; disk low 2,714 MB free)

MEASURED from commit db1f7555d with 0 files differing (the log is beside this page):
1. the rows with recipes: exit 0; a sheet of 646 x 3,786 px, 12 rows; the recipe holds 12 rows, each naming
   "VR Poker - R4 F3 - 2400x1792.png" with its box and the cell's px size (one row: the box 100 x 180 px, the cell 300 x 540).
2. a left that holds a file: the tool stopped (exit 1); no sheet written.
3. a cell that is the /tmp copy: the tool stopped (exit 1) before it opened the file; no sheet written.
4. px of the /tmp copy of F3 in the test sheet: 0 of 759 blocks at 1 to 1; 0 of 244, 154, 86 and 34 at 2, 3, 4 and 7.
All four forecasts held. The record is valid JSON and holds each row's recipe; the key holds 12 rows.

The test sheet, its key and its record were on /dev/shm alone and are removed; they went to no one. I did not look at the
test sheet; nothing is said here of how it looks. No sheet is made for anyone; nothing is named, offered or placed.
For a NEXT sheet: use this tool; put the recipe's text and the questions IN THE MAIL to the clerk; name the commit by its
FULL hash; the left picture goes in no commit.
