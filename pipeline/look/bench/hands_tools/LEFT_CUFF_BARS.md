# The left cuff's row: the bars as words, before any build

Written 22:46 MT, Dec 9, 2026, by hands_unit_twentyfive (ruling B5677, 3: the copies' width read, then the bars as
words, then one build on scratch in the hands' files alone). No bar here is in force until the lead has it. Every
number below is MEASURED by me today unless it says STATED.

## What the approved pictures have (read on /tmp copies, made again, never pushed)

| picture | cuff | stitch row to stitch row along the arm, px | the double row apart, px | cloth across the arm, px | the twill's lines apart, px |
|---|---|---|---|---|---|
| H5, 2720 wide | left (holds the fan up) | 127.5 | 23.0 | not read | 3.60 and 4.44 (two 64 px patches) |
| H5, 2720 wide | right (lies on the money) | 129.0 | 21.8 | not read | 4.90 and 5.06 |
| H3, 2752 wide | five cuffs, left to right | 123.0, 120.5, 122.5, 121.0, 122.0 | 21.0 to 21.5 | 274 to 301 | not read today |

The whole cuff on H3 and H4 is 147 to 153 px long: STATED (my own earlier read, build_hands.py line 713). By that
share (150 over 122) H5's whole cuffs are 157 px (left) and 159 px (right): a sum, not a read.
On H5 the left cuff is 0.99 of the right. On H3 the five cuffs lie within 1 percent of their middle.
The sleeve's twill on H5: 5.54 px (right), 5.78 px (left).

## What ours has (the page, hand.whole, seed 1987, from the seat's eyes, 2720 by 1530, rough)

The take is 1,700 ticks long, so its last frame is 850. Frames 0 to 750: both hands at rest. Frames 800, 833, 850:
the left hand is out over the felt and moving; the right is at rest.

| frame | cuff | ring to ring along the arm, px | across, px | mm from the eye | ribs apart, px (median) | share of its px with ribs under 2 px |
|---|---|---|---|---|---|---|
| 0 to 750 | left | 110.0 | 205.8 | 541 | 3.09 | 0.12 |
| 0 to 750 | right | 109.6 | 204.4 | 542 | 3.39 | 0.10 |
| 800 | left | 55.4 | 135.8 | 688 | 1.79 | 0.71 |
| 833 | left | 36.7 | 115.1 | 827 | 1.19 | 1.00 |
| 833 | right | 103.7 | 195.9 | 542 | 3.15 | 0.12 |
| 850 | left | 47.2 | 132.5 | 716 | 1.54 | 0.93 |

Ring to ring: the screen distance between the middles of the band's two end rings (v 0.009 and 0.190 on the cuff's
sheet; the band is 50.4 mm long). Film by this measure: UNKNOWN (the film's rings are not the same points; the old
measure gave film 34.9 px left and 102.0 px right at frame 833).
The draw range, read on this page: left 0 to 30,360 of 44,322, right 0 to 28,932 of 42,900, at every frame. So the
page draws the main range alone: MEASURED now, no longer STATED.

## Why the row is red

1. At frame 833 the left cuff's middle is at (-0.032, 0.802, 0.276), 827 mm from the eye, the arm's line 38 degrees
   off the sight line; at rest it is 541 mm off and 84 degrees. The cloth is the same on both cuffs (at rest 110.0
   against 109.6 px). So the small left cuff of frame 833 is the hand's place at that frame and not the cloth.
2. On H5 the LEFT hand holds the fan up and the RIGHT lies on the money. Ours: the scripted player takes the fan and
   looks with the RIGHT (player-script.ts lines 52 and 55; STATED by the code) and at frame 833 the LEFT is the hand
   out over the felt. The picture set beside H5 has the hands the other way round.
3. At rest both of ours are 110 px against H5's 157 and 159 (sum): 0.70 of it. At rest the levers are the rest pose
   (not moved: B3142, 5) and the eyes' field of view (70 degrees; not the hands').

## The bars, as words

- (LC1) Where it is read: the page at 2720 wide from the seat's eyes, seed 1987, both tiers, at a frame where the
  left hand holds the fan up to look, as H5's left hand does. A read at any other frame is named by its frame and
  is not set against H5.
- (LC2) At that frame the left cuff's band, ring to ring, is 145 px or more (the least whole cuff on the approved
  pictures, 147 px at 2752 wide, at 2720).
- (LC3) At that frame the ribs on the left cuff stand 3.6 px or more apart (H5's left cuff's least) on half or more
  of the band's px that face the eye.
- (LC4) With both hands at rest the left cuff's band is 0.98 to 1.02 of the right's (H5 0.99; H3 within 1 percent).
- (LC5) Nothing else moves: the rest pose; a mouse's, a controller's and a tracked hand's hold; the right cuff's
  numbers; the fold rows; cuff-stitch 12 of 12; sleeve-rib-turn 34 degrees or less; line_ticks for seeds 1987, 2, 5
  and 9 if the player's script is touched.

## Ours against them now

(LC1) NOT MET: no frame of the take has the left hand holding the fan. (LC2), (LC3) UNKNOWN at such a frame; at
rest 110.0 px and 3.09 px, both under the bars. (LC4) MET on rough, 1.004; film UNKNOWN. (LC5) nothing moved.

## The one build, and the sum before it

The only build in the hands' files that can turn (LC1) is the scripted player's left hand holding the fan up to
look (poses.ts has the left's numbers: lookBackDeg 30, lookLeanDeg 25). Before it, a sum and no build: the left
look pose's wrist and forearm, the cuff's rings thrown on the screen at 2720, read against (LC2) and (LC3). If the
sum says NOT MET, no build, and the numbers go to the lead.

## The sum, the read on a page, and why nothing is built (23:04 MT)

The sum (a probe of poses.ts and sleeve.ts on a light copy tree, the cuff's rings thrown through the eye's own view
fitted from the page's points at frame 0, worst miss 0.000 degrees; the rest's rings came back at 110.1 and 109.8 px
against the page's 110.0 and 109.6):

| pose | wrist | cuff from the eye, mm | ring to ring, px | where on the 2720 by 1530 picture |
|---|---|---|---|---|
| left hand, the fan up to look | (-0.311, 0.962, 0.581) | 503 | 194.9 | (403, 991) |
| right hand, the fan up to look | (0.334, 0.965, 0.591) | 509 | 208.5 | (2414, 1005) |

The read on a page (rough, the take made 6,000 ticks long, frames 900 to 3000 by hundreds): frames 1500 to 1900 are
the look, the fan in the RIGHT hand. There the right cuff is 207.3 px ring to ring (across 301.3 px, 498 mm from the
eye, at (2383, 1084)), ribs 5.85 px apart, 0.04 of its px with ribs under 2 px; the left is at rest (110.0 px).
Frames 2100 to 2500 (the fan held nearer): right 282.9 px, ribs 8.48 px. Film at the look: UNKNOWN (the film page's
run was not back when this was written).

So by the sum (LC2) and (LC3) would be MET with the fan in the left hand (194.9 px against 145; ribs about 5.5 px
against 3.6 by the rest's share). And set against H5's whole cuff (157 px, a sum) ours at the look is 1.24 (left,
sum) to 1.32 (right, read) of it: larger, not smaller.

Why no build: the fan cannot go to the left hand in the hands' files alone. The table lays the player's money at
(-0.29, 0.335) (src/scenes/table/layout.ts line 207, key 4, read off the approved top view: STATED) and his glass at
(0.238, 0.328). A point 60 mm over the felt at the money's place is 0.620 m from the left shoulder and 0.785 m from
the right one (straight lines, a sum); the reach's bar is 0.54 m and the arm is 0.56 m long. With the fan in the
left hand the right hand cannot take his money where the table lays it. H5 has the money under the RIGHT hand; the
top view has it on his LEFT. That is between two approved pictures and is not mine to settle.

(LC1) as written therefore stays NOT MET and no build of the hands' alone can turn it.

## Film, read on a page (23:09 MT; it replaces every "film UNKNOWN" above)

Film, 2720 by 1530, the take 3,200 ticks long, frames 0, 833 and 1500 (the film sheet's own places on the cuff):

| frame | cuff | ring to ring, px | across, px | mm from the eye | ribs apart, px (median) | share of its px with ribs under 2 px |
|---|---|---|---|---|---|---|
| 0 (rest) | left | 109.5 | 206.7 | 541 | 3.11 | 0.19 |
| 0 (rest) | right | 109.1 | 205.1 | 542 | 3.48 | 0.10 |
| 833 | left | 36.5 | 115.3 | 826 | 1.17 | 1.00 |
| 833 | right | 103.2 | 196.5 | 542 | 3.25 | 0.11 |
| 1500 (the look, fan in the right) | right | 205.7 | 302.0 | 498 | 5.73 | 0.04 |
| 1500 | left | 109.5 | 206.6 | 541 | 3.11 | 0.19 |

(LC4) on film: 1.004, MET. The film page draws its cloth's whole index (22,338, no range set) in 16 draws a hand a
frame; the rough page draws the main range alone in 1 draw.

## The bar as it reads now (ruling B5697 (1); words pushed at 23:32 MT, before the fresh read)

The kit's line 52 settles the side: picture T says where things are, H5 is for the hands alone. So the bar reads on
the hand that holds the fan up to look, which by the script is the right, with H5 turned left for right. The first
wording above and its reads stay printed. No limit moves.

- (LC1) Where it is read: the page at 2720 wide from the seat's eyes, seed 1987, both tiers, at a frame where a hand
  holds the fan up to look; the cuff read is that hand's.
- (LC2) At that frame that cuff's band, ring to ring, is 145 px or more.
- (LC3) At that frame the ribs on that cuff stand 3.6 px or more apart on half or more of the band's px that face
  the eye.
- (LC4) With both hands at rest the left cuff's band is 0.98 to 1.02 of the right's.
- (LC5) Nothing else moves, as first written.

The frames of the ONE fresh read, fixed here before it: the look at frame 1500, the rest at frame 400, a take of 3,200
ticks, both tiers.

### The ONE fresh read (made after the words were pushed; ended 23:44 MT; MEASURED, a take of 3,200 ticks)

| tier | frame | cuff | ring to ring px | across px | mm from the eye | ribs apart px (median) | share of ribs under 2 px |
|---|---|---|---|---|---|---|---|
| rough | 1500 (the look) | right, the fan's hand | 207.3 | 301.3 | 498 | 5.85 | 0.04 |
| rough | 400 (rest) | left | 110.0 | 205.8 | 541 | 3.09 | 0.12 |
| rough | 400 (rest) | right | 109.6 | 204.4 | 542 | 3.39 | 0.10 |
| film | 1500 (the look) | right, the fan's hand | 205.7 | 302.0 | 498 | 5.73 | 0.04 |
| film | 400 (rest) | left | 109.5 | 206.7 | 541 | 3.11 | 0.19 |
| film | 400 (rest) | right | 109.1 | 205.1 | 542 | 3.48 | 0.10 |

By this read: (LC1) read where it says. (LC2) MET on both tiers (207.3 and 205.7 px against 145). (LC3) MET on both
tiers (5.85 and 5.73 px against 3.6). (LC4) MET on both tiers (1.004 and 1.004). (LC5) nothing moved; nothing was built.
By the first wording (the left hand holding the fan) the row stays as printed above: NOT MET, no frame of the take
has it.
