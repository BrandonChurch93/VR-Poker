# The thumb getting ready, and the keep-out, on one tick: by file (B6422, 4a). 12:29 MT Dec 11

The hands' builder, for the shop's builder by the lead's word; the answer goes to the lead. BY FILE alone on the
standing tree ad2d9f1e: nothing run, no src line changed. File: src/hands/system.ts unless said.

## Misses first
BY FILE is not MEASURED: no tick was read. What a tracked hand's input does here is UNKNOWN.

## Which thing the system names as the one the thumb is getting ready for: NONE
- Lines 523 to 536. The thumb's readiness is one number for the hand, `m.around`, 0 to 1 (state.ts 31 to 35).
- It is the MOST (`Math.max`, line 533) over every thing that `port.near` gives within PRESHAPE_FROM + 0.2 =
  0.34 m of the palm's point (line 529; table-port.ts 242 to 247: the things the hand may take, by distance less
  their radius) and that passes lines 530 to 532: a wrapped kind (grips.ts 222: not flat, its kind in WRAP_GRIPS),
  finite numbers, its place in the grip under PRESHAPE_FROM 0.14 m from the thing, its axis within WRAP_WITHIN
  (60 degrees, line 241) of across the palm. Full at PRESHAPE_FULL 0.04 m (lines 262 to 264).
- The thing that gave the most is not kept: no id is written to the hand's state or to the world. Two things
  near the hand give one number, the greater.
- It is set only on a tick the hand is empty and the input's wrist moved (line 527); a still hand keeps it.

## On what it is reckoned
- On the INPUT's wrist of this tick, `nextReal` (line 370: `input.wrist`), at lines 529, 531 and 532. NOT on the
  solid wrist the keep-out puts up (`st.wrist`, set at line 648 from `kept`, lines 623 and 646). So on a tick
  where the keep-out raises the wrist, the thumb's number is that of the hand where the input asked it, not
  where it is drawn.
- On the things as they lie BEFORE the table's step of that tick: YES by file. The hands' system is in the slot
  "hands" (line 799), the table's things in the slot "things" (src/scenes/table/index.ts 312), and the order is
  inputs, hands, things, ... (src/core/world.ts 861, read only). `port.near(world, ...)` at 529 reads the world as
  the tick before left it.
- The order inside the tick: the number is set (535) before the solid hand's balls are laid out with it
  (`m.around` in handColliderOffsets, lines 601 and 616) and before the keep-out (623). So the thumb as laid back
  this tick is in the hand the keep-out raises this tick.

## What the keep-out itself names
`keepOut` (lines 33 to 40) gives back `by`: the solid that pushed the hand the farthest in one pass, and the
hand's point it pushed (lines 46 to 48); "the table and its rail have no name here". The system keeps of it only
`m.blocked` (650) and, where a man held the hand back, `m.blockedBy` (652 to 653). A thing's name is not kept.

## What the keep-out keeps the hand out of (so what can raise the wrist)
The felt and the rail (keepOut's `feltY`, `tableRadius`, `rail`) and the port's solids (line 345), which are
(table-port.ts 396 to 408) the heads and bodies of Sal, Vince and Donnie as six balls and the room's walls, made
once and kept. NO thing on the table is a solid of the keep-out. The hand's own balls carry the held thing
(handColliderOffsets, lines 601 and 616), so a held thing is kept out of the felt with the hand. So where the
keep-out raises the wrist near a thing on the table, it raises it off the felt, the rail or a man, not off that
thing; and the thumb's number that tick may come from any wrapped thing near the asked wrist, or be 0.

## If the raise meant is the scripted source's, not the system's
The scripted source raises a reach's arc so the hand passes KEEP_OFF_M + REST_OVER_MORE_M (14 mm) over what stands
(src/hands/sources/scripted.ts 696 to 719, overWhatStands). That raise is in the INPUT's wrist, so on those ticks
the thumb's number is reckoned on the raised wrist; it is still one number, the most over the wrapped things
near, with no thing named, and still on the things as they lie before the table's step.
