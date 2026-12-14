# B7803 4 (viii): the first run is read; a forecast before a finer run

Written 10:42 AM MT, Dec 14, by Donnie's head's second builder. No start,
no line typed, no head made or placed, no test run, no copy opened.

The tool b7803.light.py (f75a9da19) ran once, 66.1 s, exit 0. On its
grid of 48 lights by 528 paint pairs NO setting holds both parts on
all four; the least worst miss is 0.0002, at felt 0.50, wrap 0.10,
red 1.35 (the grid's edge and the paint's ceiling), green-and-blue
1.05. That is nearer than the grid's own step, so the grid is too
coarse to say yes or no.

A finer run, the same tool with its grid given by argument (the one
change, pushed with this paper before it runs): felt 0.14 and 0.30 to
0.80 by 0.05; wrap 0.05, 0.075, 0.10, 0.15, 0.20; red 1.00 to 1.35 by
0.025; green-and-blue 0.90 to 1.30 by 0.025. Output
b7803_light_fine.reads.json.

F118. On the finer grid settings that hold all four EXIST; every one
      has red at 1.25 or more and felt at 0.40 to 0.70; the greatest
      room any of them has to a range's end is under 0.005.
F119. None holds with the felt as it stands (0.14) on this grid.
F120. The run takes under 70 s.

No bar MET. Nothing named, offered or laid.
