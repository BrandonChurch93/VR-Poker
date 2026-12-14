# B7782 5: the side table's ways against the cigar box's lid. By file; no start; no line typed

Reads named at 45.256 (c6a52fc2) before they were made. src/scenes/table alone; no file of src/hands, src/shop, the men's or a head's opened.

THE LID, from 45.250 (27595e42): the box's middle (0.717, 0.697), yaw 0 (layout.ts l.310, l.312); the rule's body 218 x 50 x 142 mm (kinds.ts l.54). Seen from above the lid lies at x 0.608 to 0.826, z 0.5877 to 0.626, from 50 to 195.5 mm over the side table's top, leaning 38.3 mm to -z (away from the player). The side table is x 0.469 to 0.925, z 0.58 to 1.033 (layout.ts l.141): the lid's far edge is 7.7 mm inside the side table's far edge. The strip of top behind the body is 46 mm deep.

## 1. THE PLACES ON THE SIDE TABLE, by number (layout.ts l.310 to l.325)
 20 the cigar box (0.717, 0.697): the lid is its own.
 21 the cutter (0.557, 0.866): 245 mm from the lid seen from above, in front of the box.
 22 the matchbook (0.667, 0.945): 319 mm, in front.
 23 the peanut bowl (0.816, 0.896): 270 mm, in front.
 No place is at, on or behind the box; the lid is on the side away from all three. (Distances: MEASURED by sum of the typed places.)

## 2. EVERY WAY THAT SETS A THING DOWN, and where it can end
 a. landingFor (landing.ts l.775): places on the felt inside the player's reach alone (l.804, l.853). Not the side table.
 b. firstClear (l.1016; bought.ts l.279): the serve's places, on the felt; else floorLanding (l.1207): floor places, the side table a solid for the place and for the way (l.1138, l.1140). Not the side table.
 c. The serve's way: from serveStart (bought.ts l.127), 0.5585 m from the middle, to a place on the felt. Both ends are inside the table's circle of 0.6 m; the side table's nearest corner is 0.746 m from the middle. It does not pass over the side table.
 d. takeoff.ts (its head, l.1 to l.14): a bought thing goes up from the felt and out over the rail by Sal's hand. Not over the side table (not read past its head).
 e. Cards and money: on the felt (money.ts, cards.ts). Not the side table.
 f. letgo.ts (its head, l.1 to l.24): the roll, the keys, the two cards and the player's glass let go beyond the table go HOME on a computed way; home is on the felt. This way CAN BEGIN over the side table, where the hand is. Its standing things are read by standingOf (l.171 to l.179): l.177 leaves out every thing more than 0.8 m from the middle. The box is 1.000 m from the middle: NOT READ at all, body or lid. So this way can be drawn through the lid and through the body, when the hand lets go behind or beside the box and lower than its top.
 g. A FALL (things.ts): any other thing let go or thrown falls by the solver. The ground under it is the side table's top (l.184, l.193); its edge is read at l.1479 to l.1483; a thing coming down on a thing that is not flat stands on that thing's top (l.1500 to l.1510): for the box, 50 mm, inside a circle of 71 mm and the thing's own radius about the box's middle (kinds.ts l.111, plainRadius; EDGE_RIM_M 0.1 mm, l.1207).
 h. A thing held in the player's hand: no rule of the table's reads it (arcOver l.947 and the others pass over a held thing). The hand can carry it through the lid. Whether a hand does: UNKNOWN.

## 3. CAN ANY WAY LAY A THING ON OR BEHIND THE BOX
 By a computed way (a to f): NO. None ends on the side table.
 By a fall (g): YES, both, by line.
  ON: a thing whose middle comes down within 71 mm + its radius of the box's middle stands at 50 mm on the body's top, in the open box. With its middle behind the body's back edge by less than its radius it stands with its back in the lid.
  The body is 109 mm to each side of its middle and the circle is 71: a thing coming down over the body's last 38 mm at either end, its middle more than 71 mm + its radius off, is NOT stood on the body; the ground there is the side table's top (l.184), inside the drawn body. NOT CAST by a start.
  BEHIND: a thing that falls on the strip behind lies on the side table's top. Lower than 50 mm it lies under the lean; taller, the lid is drawn through it (the lid stands 13 mm back for every 50 mm of height). pushApart (l.2402, l.2414) keeps it 71 mm + its radius from the box's middle: at the body's back, no further.
 None of this is MEASURED in the engine: no start is granted. By file only.

## 4. THE FEWEST LINES, NOT TYPED, FOR THE RULE TO READ THE LID. Weak: counted from the lines read, not type-checked
 ONE LINE reads it wrong: kinds.ts l.54 with the size of body and lid together (218 x 195.5 x 180.3). The top would be 195.5 mm over the whole, the middle 19 mm off the model's, the circle 90 mm. Not offered.
 TO READ IT AS IT IS DRAWN the kind needs a second solid, and each reader of a thing's solid one more read. By the lines found:
  kinds.ts: 2 (the type's field; the lid on l.54).
  things.ts: about 4 at l.1500 to l.1510 (a thing coming down on the lid's top edge or stopped by it), about 4 in pushApart (l.2402 on: the circle is not the lid's shape).
  landing.ts: 2 (arcOver's top l.959; footprintOf l.318), should a way ever pass it (today none does: 2 c).
  letgo.ts: 2 (l.177's bound; l.178's top), for the home way of 2 f.
  About 14 lines in four files for all; about 10 for the fall and the home way alone, the two that can reach the lid.
 THE FORECAST of 45.256, "3 to 6 lines in kinds.ts or things.ts": FELL. "No way of the table's sets a thing down on or behind the box": stood for the computed ways, FELL for the fall. "The rule sends home what would lie on the body (things.ts l.1462)": NOT what l.1462 says; it is a note on a thing let go LEVEL with a top; a thing coming DOWN is stood on the body (l.1500 to l.1510).
A read by file calls no bar MET. Nothing named, offered or laid.
