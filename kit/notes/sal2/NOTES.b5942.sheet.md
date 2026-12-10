# B5942 (5), (6): the scratch pair and the sheet (sal2, Dec 10, drawn 11:32 to 11:41 AM MT)

SCRATCH STILLS, not a proof. Nothing is said here of a look. No build; nothing named; both commits stay on their branches.

## What was drawn (MEASURED; `bash /tmp/k/b5942/sheet/draws.sh`, = scratch/b5942.sheet.draws.sh; state in prints/b5942/draws.state.txt)
- 8 draws, one at a time, each EXIT 0: on tree 45814ad0 rough twice, film once; on tree 675acb13 rough four times, film once.
- Every draw: night.first, seed 7, keys_lost shown at tick 72515, the still kept at tick 72545 (age 29 of "take the keys", the touch),
  from the seat, 1280 by 960, the world's keys at (-1.9, 744.0, -90.6) mm. A rough still took 13 to 15 s, a film still 91 s.
- Disk before each draw, MB: 1733, 1731, 1729, 1727, 1725, 1723, 1722, 1720; after the last 1718. Tree back on ff16c96a, status 0, no vite or chromium left.

## Draws again (MEASURED; `sha256sum /tmp/k/b5942/d/*/*.png`)
- 45814ad0 rough, 2 draws: one sum (7c64188c...). 675acb13 rough, 4 draws: one sum (32c7eef9...). So a rough draw again is the same file, byte for byte.
- Film: one draw of each (45814ad0 e8efdc28..., 675acb13 639e9972...); film drawn again: UNKNOWN here.

## How far the two commits differ on this still (MEASURED; numpy over the two stills, draw 1 of each)
- rough: 21,041 px of 1,228,800 differ at all, 16,040 by over 8 levels; all inside x 466..726, y 472..711.
- film: 25,060 px differ at all, 19,233 by over 8 levels; all inside x 462..735, y 478..717.
- Both boxes lie inside the sheet's cell (x 430..810, y 410..750) and inside the pair's cell (x 320..960, y 330..810): outside the cell the stills are the same px.

## The pictures
- (5) prints/b5942/b5942.open-hand.pair.png: 675acb13 left, 45814ad0 right, rough above, film below, commits written on it; `python3 pair.py`.
- (6) sheets/sal2/sheet_sal_keys_b5942.png on branch sheets/sal2 (the picture alone): 4 rows by 2 cells, sides by lot (scratch/b5942.sheet.lot.py.txt),
  one row is one cell twice in a row and one row is a pair shown again with its sides changed (B5193); every row of its own draws (B5116 (2)).
  The key is with the lead alone; it is in no commit. `python3 sheet.py`.
- A first make of the sheet cut its second head line at the right edge (seen by me on the picture); the head was set in three lines and a width check added before the push. The cells did not change.

## Found beside it (MEASURED: `ps -eo pid,lstart,args`)
- A dev server of mine was left up: `npm exec vite --port 4810 --strictPort --bypass-lock`, started 10:25:23 AM MT, inside the first run of
  tests/scene.sal.b2712-laugh-pupil-hidden.browser.test.ts (port range 4500..4899) that I stopped at 10:26 AM. Killed by me at about 11:33 AM.
- That file was read again from its start afterwards (2 passed). Whether any browser file read after 10:26 AM drew port 4810 and was answered by the
  left server: UNKNOWN (the logs write no port; one chance in 400 a file). The draws use port 4197.

## A fault of mine at the push (MEASURED: `git ls-remote origin agent/sal2-collar-wing-bars` before and after)
- At 11:43 AM MT I ran the notes' push in a shell where the commit helper was not loaded; the commit's hash was empty, and
  `git push origin <empty>:refs/heads/agent/sal2-collar-wing-bars` took the branch off the remote. No other branch was in that command.
- At 11:44:08 AM I pushed the same tip back (0a5883864be0f03d9198f1db772e038dc2cf7db6, no force, no history changed); ls-remote reads that hash again.
- The branch was off the remote for under one minute. Whether anyone read it in that minute: UNKNOWN.
- From now on a push of mine stops when its hash is not 40 hex letters.
