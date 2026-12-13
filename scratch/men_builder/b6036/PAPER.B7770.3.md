# PAPER.B7770.3 — B7770 (3): a neck box on the pair; the head's material beside the hands'; a forecast for the hands' sheen at the head's own. ON PAPER; no start; nothing typed; no file written but papers.
The men's builder, 12:17 PM MT, Dec 13. Forecasts first: FORECAST.B7770.1 (e27fade7) and .2 (2ac45d09). The stills are today's pair on scratch fc90fc8d (rough, the seat, seed 1987, tick 68,404, words off), read in place. Software GL in the workspace's browser: not a headset. Nothing named, offered, laid; nothing MET; no choice made.

## Misses, mine, first
- B2 FELL twice: I forecast the neck's red 20 to 60 under the near hand's; it is 6.4 under. I forecast the neck within 30 of the far hand on red; the lit neck box is 72.6 over it (the shaded box under his jaw is 16.3 over).
- B5 was cut short by my own head of 40 lines; one widening (FORECAST.B7770.2) read the rest.
- D3 NOT READ: where the head's file is loaded (src/core/prefetch.ts l.38 fetches it; the loader's line was not found by my words). Not needed for the numbers below.
- The neck boxes are mine, placed by a grid of mean colours under his chin and by the still as seen; that N is neck and not the top of his chest is BY THE HEAD'S SPAN (114 mm under his lower teeth) and SEEN, not proven by a draw with the head hidden.

## (i) The boxes on both stills (MEASURED; means R, G, B; right and bottom edge not counted)
| box, px | at hands' sheen 1 | at 0.28 | 0.28 minus 1 |
|---|---|---|---|
| HL, near hand, lit, (2010, 1070) to (2110, 1130) | 237.4, 133.7, 103.0 | 238.2, 134.2, 103.4 | +0.8, +0.5, +0.5 |
| HR, far hand, shaded, (1920, 942) to (1980, 956) | 158.4, 94.1, 65.5 | 153.8, 87.7, 59.4 | −4.7, −6.4, −6.1 |
| N, neck, lit, under his chin's shade and over the tee, (2300, 682) to (2360, 714), 1,920 px | 231.0, 169.7, 136.3 | 231.0, 169.7, 136.3 | 0.0, 0.0, 0.0 |
| NS, the shade under his jaw (head's mesh), (2300, 660) to (2340, 678), 720 px | 174.7, 108.9, 78.2 | 174.7, 108.9, 78.2 | 0.0, 0.0, 0.0 |

| hands minus neck | at 1 | at 0.28 | the gap |
|---|---|---|---|
| HL − N (lit against lit) | +6.4, −36.1, −33.3 | +7.2, −35.5, −32.9 | closes by 0.6 on green, 0.4 on blue; opens 0.8 on red |
| HR − N | −72.6, −75.6, −70.8 | −77.3, −82.0, −76.9 | opens by 4.7, 6.4, 6.1 |
| HR − NS (shade against shade) | −16.3, −14.8, −12.6 | −21.0, −21.2, −18.8 | opens by 4.7, 6.4, 6.1 |
| HL − NS | +62.7, +24.7, +24.8 | +63.5, +25.3, +25.3 | opens under 1 |
- B1 STOOD: the neck reads the same at 1 and at 0.28 to 0.0.
- What it says: lit against lit, hand and neck have nearly one red (237 and 231) but the hand is 36 lower on green and 33 on blue: the hand is the redder, fuller colour; the neck is paler. Lowering the hands' sheen to 0.28 closes under 1 of that. Shade against shade, the far hand is already darker than the shade under his jaw and 0.28 takes it 5 to 6 further away.
- WEAK, by name: hand and neck are different places, turned differently to the lamp, and the neck has a colour picture where the hand has one stored colour. A gap between two boxes is not a gap between two materials. One tick, one seat, one tier.

## (ii) The two materials, BY FILE, read in place
| | hands: donnie_painted (rough body's file) | neck and face: donnie_clay_face (rough head's file) |
|---|---|---|
| sheen | KHR_materials_sheen: colour 1, 1, 1; sheen roughness 0.28 | NO sheen extension in the file. three's own start is sheen 0, sheen colour 0, 0, 0 (MeshPhysicalMaterial.js l.223, l.357); the loader sets a sheen only from that extension (GLTFLoader.js l.1107 to 1120). So: 0 |
| roughness | 0.4, no picture | factor 1.0 times a roughness picture |
| colour | factor 1, 1, 1, 1 times the corner's stored colour (skin 0.640, 0.307, 0.211) | a colour picture; a normal picture |
| other | double sided | the file's only extension in use is clearcoat, on the eye |
| what wear.ts does | KEPT, returned as it is (l.89 to 95), then sheenBySkin (P3W, scratch): sheen times the table's number on skin corners | KEPT (l.28), returned as it is; sheenBySkin leaves it (it acts on donnie_painted alone) |
| elsewhere under src | the men's skin grade by its mask (lights.ts, MEN_BODY_SKIN_GRADE) | lights.ts l.890 names it in a wrap table (0.05), l.1346 uses it; no line under src sets a sheen on it (git grep "sheen" over src: wear.ts, the world's materials.ts l.266 to 269 for worn materials, and room, table and ui lines that are not his) |
- three's Material.js: NOT READ; the read did not need it. Which class the loader makes for a material with no extension was not found by my words (RECKONED: the standard one); either way its sheen is 0.
- On film it is otherwise (my PAPER.B7755.5): hands and neck there are donnie_clay_skin worn as the world's clay, sheen 0.25. The film head's file is NOT READ.

## (iii) A forecast, not a choice
- The hands' sheen setting that equals the head's own on rough: 0. (The head's material has no sheen at all.)
- The two hand boxes there, by a straight line through the pair's two points carried from 0.28 on to 0:
  - HL: 238.5, 134.4, 103.6 (from 1: +1.1, +0.7, +0.6).
  - HR: 151.9, 85.2, 57.0 (from 1: −6.5, −8.9, −8.5).
- Against the neck there: HL − N about +7.5, −35.3, −32.7; HR − NS about −22.8, −23.7, −21.2.
- WEAK, by name: the line is straight in light, not in the 8-bit px after the grade's knee and the screen's curve; it is carried 39 % past the pair's span; two points give no check of straightness. I would hold each number only to 2 on HL and 4 on HR.
- What the forecast says if it holds: matching the head's sheen does not bring the hands to the neck. The lit gap (green 36, blue 33) is not the sheen's; it is colour (the stored skin colour and the grade against the head's picture) and roughness (0.4 against 1.0 with a picture). The shaded hand goes darker. So the sheen alone neither mends nor much harms hands against neck in the light, and harms it a little in the shade. Said as a reading for your choice, not a choice.

## NOT DONE, by name
A box on the neck drawn with the head hidden; the head's pictures' mean colour and roughness; the film head's file; where the head's file is loaded; three's Material.js; a third point for the line; a second seat or tick; film; a headset.
