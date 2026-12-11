# B6029 (4): the words of the three lines, pushed before any change to them

Written 9:24 PM MT, Dec 10, 2026, by the men's builder. Scratch alone; named to no one; on no line.

THE BAR IS NOT MOVED. B2120 (3)'s numbers stay 3.0 degrees and 0.15 of the share. By the lead's B6029 (4) the three
lines that read them compare with a room of 1e-9 in the bar's own unit, and each line says the room in its own words:

1. tests/men.lookbound.test.ts, row "Vince: 8 drawn steps ending 2 before the grab; Donnie: no value of his own, the
   common share": "the share's largest step on the minus side times 20 is at or under 3.0 degrees": passes at or
   under 3.0 + 1e-9 degrees.
2. tests/men.sip.test.ts, row "Vince's own ease on the minus side (B2120 (3)): 9 drawn steps ending on the grab, no
   step of the share over 0.15, and the face takes it only on that side": "no step of the share over 0.15": passes
   at or under 0.15 + 1e-9 of the share.
3. the same row: "the largest step times 20 at or under 3.0 degrees": passes at or under 3.0 + 1e-9 degrees.

WHY A ROOM (MEASURED 8:33 PM MT on f4ddf42f): the list's entries are 0.15 exactly; the rows read a step as the
difference of two running sums of the share, and that difference is 0.15000000000000002, times 20
3.0000000000000004. A step of 0.150000002 or of 3.00000001 degrees still fails.

WHAT IS NOT CHANGED: no pin (both rows keep their list pinned by value and stay red at it, by name); no list in
src/scenes/men/sip.ts; no title; no other line of either row; the fourth line of the kind in men.sip ("from -15 and
from -20 degrees no drawn step of the shoulders over 3.0", which reads 3 and holds) keeps its 3.0 with no room.

HOW IT IS SEEN: both rows stop at their pin before these lines, so in the files as they stand the three lines are
not reached. Red before and green after are read by a scratch copy of each row that reads on past the pin
(expect.soft from the pin on), made from the file before the change and again from the file after it, removed after.
