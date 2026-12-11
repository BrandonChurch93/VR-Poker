# B6330 (3): can the corner skin stand behind the hollow's rim at the hold? On paper, by points; no build, no head file

Written 10:51 AM MT, Dec 11, by Donnie's second builder, for the lead. It answers THE ONE QUESTION of the second mouth's paper
b6321.paper.txt (kit/notes/second-mouth-scratch/dec9-morning/b6321/ at ccd5cd49; read by one call, sha256 c5ac8b6a; nothing of
it is copied into this branch but the 13 points' numbers and the words quoted). Nothing is made, nothing drawn, no head file
changed, nothing placed. Every number below is MEASURED by one reader on one file unless it is marked otherwise.

THE FILE: his base film head, here /dev/shm/f/fs1e.n.film.glb, sha256 1b847a62 (MEASURED; 12,499 points, 22,333 triangles in
the draw "head"; _PART 0 on 11,731 points, 3 on 122, 4 on 324, 5 on 322). ITS SKIN IS MY STANDING FILM'S: its 11,731 skin
points lie beside those of my standing film fitted on the join 0743e0b4 (/dev/shm/f/w7.j3.n.film.glb, 2da45963) with a
greatest difference of 0.0 mm at rest and in each of the nine shapes of the hold. Neither file is in a commit of mine.
THE READER: second_builder/corner_skin_against_the_hollows_rim_by_points.py (committed at 8aa57f036 before these numbers and run
from that clean commit; its record
second_builder/b6330/corner_skin_against_the_hollows_rim_fs1e_film.json). The rim: the 80 points of _PART 0 that share a rest
place with a point of _PART 5. THE HOLD: the join's (src/faces/live.ts at 0743e0b4, LAUGH_MIX_BY_MAN.Donnie.hold): jawOpen 0.60,
mouthSmile 0.75, cheekSquint 0.50, mouthLowerDown 0.40, mouthUpperUp 0.22. THE PEAK: jawOpen 0.60, mouthSmile 1.0, cheekSquint
0.75, mouthLowerDown 1.0, mouthUpperUp 0.25.
DOES MY READER READ HIS FILE AS HIS PAPER DOES? Yes where both say a number: rim 80 points; corners 1705 (-35.43, -91.45,
17.56) and 2342 (37.36, -90.96, 16.64); at rest the 13 stand 0.10 to 3.91 mm under their corner (his 0.1 to 3.9); at the hold
0.79 to 5.49 mm under his right corner and 2.15 to 9.63 under his left (his 0.8 to 5.5, 2.2 to 9.6); against the rim's nearest
point at the hold from 7.50 mm behind to 0.71 mm before it (his 7.5 and 0.7).
"BEFORE" AND "BEHIND" HERE: along the file's own +z (the face's forward). It is not an eye's ray; the head's turn in the room
is not in it.

## THE ANSWER

YES by the file's forward line, and 10 of the 13 stand so already at the hold. NO if the ask is that standing so takes their
px off the dark gap's side: by his paper and this reader together it does not (see WHAT IT WOULD NOT DO).

THE 13 POINTS (z less the rim's, mm: above 0 BEFORE the rim along the file's +z, under 0 BEHIND it; "nearest" = against the
rim's nearest point in space; "loop" = against the loop at the point's own place seen from the front; aside = how far outside
the loop's line in x,y; none of the 13 falls inside the loop at any of the three):

| point | side (his) | hops from the rim | rest: nearest, loop | HOLD: nearest, loop, aside | peak: nearest, loop |
|---|---|---|---|---|---|
| 1333 | right | 5 | -6.35, -5.68 | -7.50, -6.72, 2.40 | -7.30, -6.36 |
| 1556 | right | 2 | -2.17, -1.50 | -3.16, -3.29, 1.74 | -3.40, -3.33 |
| 1559 | right | 1 | -0.11, 0.31 | -0.55, -0.61, 0.88 | -0.42, -0.63 |
| 1703 | right | 1 | -1.17, -1.18 | -0.09, -0.22, 0.50 | 0.05, -0.13 |
| 1702 | right | 1 | 0.16, -0.09 | 0.71, 0.71, 0.40 | 0.78, 0.78 |
| 2106 | left | 1 | -0.38, -0.38 | -1.19, -1.47, 0.81 | -1.23, -1.49 |
| 1664 | left | 6 | -5.28, -5.28 | -5.70, -7.62, 3.40 | -5.29, -7.44 |
| 1732 | left | 5 | -4.29, -4.29 | -6.54, -6.61, 3.03 | -6.40, -6.49 |
| 1755 | left | 4 | -3.33, -3.33 | -5.33, -5.40, 2.03 | -5.29, -5.36 |
| 1756 | left | 3 | -0.99, -1.06 | -2.68, -2.79, 2.62 | -2.79, -2.73 |
| 1834 | left | 2 | -0.30, -0.30 | -1.16, -1.21, 0.86 | -1.09, -1.14 |
| 1979 | left | 1 | -1.32, -1.32 | 0.12, -0.19, 0.99 | 0.25, -0.08 |
| 1980 | left | 1 | -0.11, -0.56 | -0.06, 0.02, 0.73 | 0.02, 0.09 |

AT THE HOLD, by both readings (against the rim's nearest point in space; against the loop at the point's own place seen from
the front):
- 10 of the 13 stand BEHIND the rim by both: 1333, 1556, 1559, 1703 (his right); 2106, 1664, 1732, 1755, 1756, 1834 (his left);
  the least of them 1703, 0.09 mm behind the nearest rim point and 0.22 mm behind the loop at its place.
- 1702 (his right, 1 hop, 0.40 mm aside of the loop) stands BEFORE it by 0.71 mm by both.
- 1979 and 1980 (his left, 1 hop) stand level with it: 1979 0.12 mm before the nearest rim point and 0.19 mm behind the loop
  at its place; 1980 0.06 mm behind the nearest rim point and 0.02 mm before the loop at its place.
- Seen from the front, none of the 13 falls inside the loop (the opening) at rest, at the hold or at the peak; at the hold
  they lie 0.40 to 3.40 mm outside the loop's line.
WHAT CARRIES 1702 BEFORE THE RIM (its z less rim point 1758's, by shape, at the hold): at rest 0.16 mm (Brandon's shape);
jawOpen at 0.60 adds 0.67; mouthLowerDownRight at 0.40 adds 0.10; mouthSmileRight takes off 0.16, cheekSquintRight 0.03,
mouthUpperUpRight 0.03. My sum: 0.71.
For 1979 against rim point 2107: at rest 0.24 (against that point; its nearest rim point at rest is 2918, 1.32 mm behind);
mouthLowerDownLeft adds 0.13; mouthSmileLeft takes off 0.14, mouthUpperUpLeft 0.06, cheekSquintLeft 0.03, jawOpen 0.02.

## THE SMALLEST CHANGE THAT WOULD PUT ALL 13 BEHIND (named, not made; the lead rules before any make)

In the film's shape jawOpen, point 1702's z move made 1.19 mm less at weight 1 (0.71 mm at the hold's 0.60; my division), so
that it stands level with rim point 1758 at the hold; in mouthLowerDownLeft, point 1979's z move made 0.30 mm less at weight 1
(0.12 at 0.40). Two points, two shapes; the rest shape is Brandon's and is not touched (B970). To stand a clear 0.5 mm behind:
2.02 mm and 1.55 mm less at weight 1 (my sums). 1980 is level and would want 0.05 mm by the loop's reading.
FORECAST OF THAT CHANGE, were it made:
- It changes film bytes (B5784 stands against that without the lead's word): the film's sha256 changes, so every record of
  the film is unread and the film's long rows are read again (hours; the lids alone about 100 minutes on one drawer).
- 1702 lies 0.40 mm aside of the loop at the hold; moving it 0.71 mm back turns the line from the loop to the point by
  about 61 degrees, from 0.71 forward over 0.40 aside to level (my arithmetic: the arc tangent of 0.71 over 0.40). The rows nearest: the lip's edge, the corners' dark px
  (B4220 (5)), the corner pit. I forecast no number for them: UNKNOWN until read.
- On the rough: UNKNOWN; his paper and this reader read the film alone.

## WHAT IT WOULD NOT DO (why the YES may be no use to him)

- The rim is the skin's own edge. The hollow hangs BEHIND it: by his paper (STATED by him, not read by me) the nearest front
  triangle of the hollow lies 14.5 to 32.7 mm behind the 13 at the hold. An edge covers nothing; skin that stands behind the rim along +z is still before the
  hollow, and from the front it is still drawn before it.
- His own draw says so at the peak: the px he names are first lit on points 1333, 1556, 1559, 1664, 1732, 1755, 1756, 1834
  and 2106 among others, and at the peak those nine stand 0.42 to 7.30 mm BEHIND the rim's nearest point by this reader.
  They are behind the rim and they are the first lit px on the gap's corner side all the same.
- So I HOLD (STATED, not measured): putting 1702 and 1979 behind the rim would not change which thing is first lit on the
  corner side of the dark gap. What bounds the gap there is the corner's lower skin outside the loop, which is where
  Brandon's shape and the smile's shapes lay it.

## FOUND BESIDE IT (named, not mended)

At his right corner the skin's own edge runs through 6 places that share no rest place with a point of the hollow: points
1846, 7688, 7689, 2158, 2111, 2227, all within 1.3 mm of corner point 1705 at rest (my arithmetic on the rest places the
record names; the farthest 1.17 mm). At his
left corner there is none. So at his right corner the hollow does not hang on the whole of the skin's edge. Whether a px shows
there: UNKNOWN, not read. The fit is the join's; the skin's edge is my head's.

## UNKNOWN

- The eye's own ray at the hold (the head's place and turn in the room): not in this arithmetic.
- Whether the hold's page shows the same px as his peak's draw: his paper says it was not printed px by px; I drew nothing.
- The rough tier.
