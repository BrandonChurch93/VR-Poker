# B7777 5: the cigar box, drawn 195.5 mm where kinds.ts l.54 gives 50, by file. FOUND, NOT MENDED. No start; no line typed

Reads: named at 45.249 before they were made. The model's numbers: MEASURED from the two files' JSON chunk (kit/notes/b7777/glbbox.py.txt, glbbox.out.txt).

## 1. DOES ITS LID STAND OPEN: YES, and by its plan
 The model (rough and film alike): one mesh, one material (prop.cbox.mat), no child; x -109.0 to 109.0, y -25.0 to 170.5, z -109.3 to 77.3 mm about the thing's middle.
 Its builder, pipeline/blender/table/build_props.py: l.1232 "hinged lid standing open"; l.1234 w, h, d = 0.218, 0.050, 0.142 (the BODY: y -25 to 25, z -71 to 71; the clasp to 77.3); l.1257 "standing open (~102 deg tilted back from rear edge)"; the turn at l.1267, 102 degrees about the hinge at the back's top edge.
 So of the 195.5 mm: 50 is the body, 145.5 is the lid over the body's rim; the lid leans 38.3 mm out behind the body's back edge (z -71 to -109.3).
 The plan names it open: layout.ts l.310 "Cigar box, open", on the side table at (0.717, 0.697), yaw 0 (l.312); kit/02-SUBJECT.md l.38 "an open cigar box".

## 2. WHAT READS THE 50
 kinds.ts l.54: cigar_box, a "box", size [0.218, 0.05, 0.142], 0.4 kg, not flat. The rule knows the BODY alone:
 a. halfOf (things.ts l.155 to l.158): 25 mm; its underside and its top are its middle less and more 25 mm.
 b. Seen from above against other standing things it is a CIRCLE of 71 mm: plainRadius, kinds.ts l.111, the lesser of 218 and 142 halved; pushApart (things.ts l.2401 to l.2405, l.2033).
 c. Against a card or a flat thing sliding: a box's rectangle as it lies (things.ts l.1639 to l.1642).
 d. A falling piece comes down on its top at its middle + 25 mm, inside its circle (things.ts l.1505, l.1508).
 NOTHING READ BY ME READS THE LID: no line of src/scenes/table found by the greps of 45.249 names a lid, its 145.5 mm or its 38.3 mm. (Weak: greps and the lines named, not every line of the folder.)

## 3. WHAT A THING SET DOWN BESIDE OR ON IT DOES, by file
 BESIDE, a standing thing: pushed apart from the 71 mm circle. Two things follow from the numbers, NOT RUN:
  - along its long side the body reaches 109 mm from its middle, 38 mm past the circle: a standing thing can be within the drawn body's corners by this rule;
  - behind it (the lid's side) nothing bars the lid's lean: the lid's face stands 50 + 4.7 x s mm over the side table at s mm behind the body's back edge (102 degrees), so a whiskey glass (85.0) stood within 7.4 mm of the back edge, and a beer bottle (230.0) or a whiskey bottle (280.0) within 38.3 mm, would be DRAWN THROUGH the lid.
 BESIDE, a flat thing sliding: it goes about the box's rectangle at its own height (things.ts l.1805 to l.1811, l.2260); the lid is above that height and not read.
 ON IT, laid by the rule: the box holds up NOTHING. pileUnderAt reads flat kinds alone (things.ts l.656 "if (!kind || !kind.flat) continue"); a flat thing LAID with its middle over the box is set at the ground's height there, inside the drawn body. Whether any way lays a thing there (landing.ts bars a resting place in a standing thing's outline, STATED at its head l.5): NOT CAST.
 ON IT, let fall: a piece falling steeply comes down on the top at 25 mm and stops on the top's edge (things.ts l.1457, l.1505 to l.1508), slipping off unless it goes on; a thing let go level with a standing thing's top inside its outline is not stood on it, it goes home (l.1462, tests/table.restahead named there).
 OVER IT: every height of the box the ways read is the body's 50 mm; a way lifted over "the top of the tallest thing it passes over" (landing.ts l.60 to l.65, at most 50 mm over that top) is read against 50, not 195.5: a carried thing passing over the box from behind passes THROUGH the drawn lid up to 145.5 mm over the rim. NOT RUN.
 Its place: the side table, not the felt; the three things beside it by plan (layout.ts l.315, l.320, l.325: the cutter, the matchbook, the bowl) lie at z 0.866 to 0.945, on the side AWAY from the lid if the model's -z is the room's -z at yaw 0 (the draw's axes NOT CAST).

## 4. TESTS, by grep: "cigar_box" in tests/table.*.ts: table.audit (l.110, the mesh's name), table.far (l.24, l.26, l.164), table.peanutreach (l.311, l.324), table.pbr-and-budget (l.79). None of those lines reads its height, its lid or its top. Whether table.audit holds the model's bounds against kinds.ts: NOT READ.

FOUND: a drawn lid of 145.5 mm that no rule read by me knows. NOT MENDED. Whether it is a fault is not mine to say: the plan asks for an open box.
Nothing named, offered or laid. No bar MET.
