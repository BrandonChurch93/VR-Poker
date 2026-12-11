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
