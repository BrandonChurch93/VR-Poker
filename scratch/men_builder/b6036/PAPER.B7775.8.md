PAPER.B7775.8, the men's builder, 9:31 AM MT, Dec 14. For B7775 (5), AFTER the mail: the same two materials on FILM, by file, and what differs from rough. On paper: no start, no typecheck, no build, no line typed, no fetch, no head's file written or copied. Everything here is BY FILE or a SUM; nothing is drawn; it calls nothing MET.

MISSES, MINE, FIRST
1. C84: my mail of 9:27 AM said python3 ran five times for PAPER.B7775.4. It ran six: the one left out is the read of the body's hand corners (public/assets/men/donnie-body.rough.glb, in place).
2. This paper's number is 8, not 6 as I planned: two widenings took 6 and 7. Each was pushed and read back before its read (FORECAST.B7775.6 at 2aa32f52, FORECAST.B7775.7 at 5ab5a258; the first, FORECAST.B7775.5, at 560ced95).
3. Forecasts that FELL: U2 in part ("a neck on the body": the film body has no skin above y 0.806); U4 (I said the grades' hue does not differ by tier: it does, on the hands); W3 (I said the roughness lift to 0.94 is the painted's only: l.1677 has no tier and no painted in it). V1 in part (the look's clay is two colours, and A's red is 0.694, not near 0.6).
4. Forecasts that STOOD: U1, U3 (its last part, the head's grade the same on film, rests on my read of lights.ts l.1337 to 1516 this morning and was not read again), V2, W1, W2, W4.
5. Guard: nothing in B7775 differs from my papers.

A. THE HEAD'S MATERIAL ON FILM (public/assets/men/donnie-head.film.glb, 7,731,296 bytes, read in place)
- donnie_clay_face: no sheen, no factor colour, roughness factor 0.72, NO roughness picture; colour picture "donnie_clay_face-colour.film" 2,048 px JPEG; normal picture "donnie_clay_face-normal.film".
- Mesh "head": 12,499 corners; POSITION, NORMAL, TEXCOORD_0, COLOR_0, _PART. The teeth wear the same pictures under donnie_clay_teeth.
- The neck's place, found by the same rule as on rough (front profile at x near 0 steps from z +0.021 at y -0.16 to -0.014 at y -0.18; faces wholly under y -0.170, normal z over 0.3, z over -0.09): 112 faces, 76.9 cm2.
- Colour there: stored 206.9, 141.7, 134.7; linear 0.623, 0.270, 0.242; green over red 0.433, blue over red 0.388. Corner colour there 1, 1, 1.

B. THE HANDS' MATERIAL ON FILM (public/assets/men/donnie-body.film.glb, 2,760,148 bytes, read in place)
- Mesh donnie_skin, material donnie_clay_skin: 1,450 corners, 1,300 of them on hand and finger bones, y 0.711 to 0.806. POSITION, NORMAL, TEXCOORD_0, JOINTS_0, WEIGHTS_0: NO stored corner colour.
- By file: factor 0.680, 0.395, 0.275; roughness 0.78; sheen colour 1, 1, 1, sheen roughness 0.5. No picture.
- The file's numbers are NOT what is drawn: wear.ts l.13 and l.101 to 107 swap donnie_clay_skin for the world's clay, named donnie.built.clay; materials.ts l.264 takes the look's colour, not the file's.
- The look's clay (config/look.json l.234 to 248): colourA #d9a08e (linear 0.694, 0.351, 0.271; green over red 0.507, blue over red 0.390), colourB #a8604c where the layer's tone shows (0.392, 0.117, 0.072; 0.299, 0.185), roughness 0.74 to 0.86, sheen 0.25, sheen colour #ffd8c0 (1, 0.687, 0.527), sheen roughness 0.5 (materials.ts l.269), cavity 0.34, stain 0.08.
- No skin on the film body above y 0.806. The film neck is the head's own, as on rough.
- A mesh donnie_standin_head (422 corners, no skin weights) is in the film body. Whether it is drawn: NOT READ.

C. THE GRADES ON FILM (src/world/lights.ts, blob 100e9233, l.205 to 225, l.226 to 234, l.1596 to 1682)
- donnie.built.clay is in the hook's table (l.232), painted false.
- Colour: times 0.65, 0.72, 0.76 flat, mask 1 over the whole material (l.1610 to 1612, l.1637, l.1640). The 1.16, 1.02, 1.02 mix is the painted's only (l.1638 to 1639), so it is rough's only.
- The lift 2.08, 1.26, 1.58 by world z is on Donnie by name, with no tier in it (l.1650 to 1652): the same on film.
- Roughness: lifted to at least 0.94 by the mask (l.1677), and the mask is 1 on film. Whether the world's clay sets its own roughness after that line: NOT READ.
- The head's grade 1.92, 2.48, 2.28 and its 0.91: the same on film, as I read l.1337 to 1516 this morning; not read again.

D. WHAT DIFFERS FROM ROUGH
| thing | rough | film |
|---|---|---|
| head's colour picture | 1,024 px PNG | 2,048 px JPEG |
| head's roughness | picture, 256 px, 0.722 on the neck | no picture, factor 0.72 |
| neck's colour, linear | 0.594, 0.247, 0.221 | 0.623, 0.270, 0.242 |
| neck's place | 89 faces, 73.5 cm2 | 112 faces, 76.9 cm2 |
| hands' material | donnie_painted, kept as the file has it | donnie_clay_skin, swapped for the world's clay |
| hands' colour | stored on corners: 0.640, 0.307, 0.211 and 0.680, 0.395, 0.275 | the look's A 0.694, 0.351, 0.271 and B 0.392, 0.117, 0.072 by a layer |
| hands' roughness by file | 0.4 | 0.74 to 0.86 |
| hands' sheen | white, at the file's strength, times the P3W number on skin | 0.25, warm (1, 0.687, 0.527) |
| hands' colour grade | 0.754, 0.734, 0.775 below y 0.94 | 0.65, 0.72, 0.76 |
| the lift | up to 2.08, 1.26, 1.58 | the same |
| head's grade | 1.92, 2.48, 2.28 | the same (not read again) |
- The P3W trial (wear.ts l.55 to 74) acts on donnie_painted only: it does nothing on film.

E. A SUM, WEAK: THE HUE OF HAND AGAINST NECK, BY FILE
| step | rough, green | rough, blue | film, green | film, blue |
|---|---|---|---|---|
| colour as stored (film: colour A alone) | x1.219 | x0.941 | x1.171 | x1.005 |
| the two base grades | x0.754 | x0.837 | x0.858 | x0.985 |
| both, before the lift | x0.919 | x0.788 | x1.004 | x0.990 |
| the lift, if whole | x0.606 | x0.760 | x0.606 | x0.760 |
| all | x0.557 | x0.599 | x0.608 | x0.752 |
| MEASURED on the Dec 13 stills | x0.563 | x0.522 | NOT READ | NOT READ |
- Each number is hand over neck of green over red or blue over red.
- Said plain: on film, by file, the hand's colour A after its grade has the neck's hue to within 1 % on both channels. What is left on film is the lift alone, and colour B where the layer shows it.
- FORECAST for film, not drawn: with the lift whole the lit hand reads redder than the neck by about the same green gap as rough and a smaller blue gap. With the lift's tint made even, the film hand and neck would differ in hue only by colour B, the cavity and the stain.
- WEAK because: colour B, the cavity and the stain are left out and all three darken or redden; the tone curve is not in it; the lift is taken as whole and the hands' world z is NOT READ; the order of the world's layer and the grade in the shader is NOT READ; nothing on film was drawn.

PROCESSES, BY NAME
- git (ls-remote, hash-object, read-tree, update-index, write-tree, commit-tree, push, show, grep, rev-parse, status), sed, awk, cut, df, free, pgrep.
- python3 three times: the two film files in place (pictures decoded in memory, nothing written); one material of the film body printed whole; one sum on typed numbers.
- No node, no vitest, no typecheck, no build. No file written but papers. No throwaway file.

STATE (MEASURED 9:31 AM): checkout de06a74eb, git status 0 lines, references/approved 0 lines, root 1695M free, memory 6796 MB available, pgrep 0. Lowest root read this order: 1,695 MB.

NOT DONE, BY NAME
- Anything drawn on film; the hands' world z; the lift proven by a draw; how much of the film hand shows colour B; whether the clay's own roughness overrides 0.94; the order of the layer and the grade; the head's grade lines read again; the head's normal picture on either tier; whether rough's painted has skin corners over y 1.02; whether the stand-in head is drawn; a headset.

STANDING
- Nothing named, offered, laid or joined. No bar MET. A read by file calls nothing MET. No way chosen.
- The sheen's mend NOT CHOSEN; P3W a trial; 0.25 named, not chosen; 0.28 the trial's number; the seven ways stay on paper; U1 NOT TYPED.
- T5, T7 and the rail on the held payments stay NOT MET by name; the words of tests/men.test.ts 418 stay; the 60 mm bar stays STATED.
- 47016648 stays the named hash; de06a74e closed and scratch; every scratch hash stays scratch. FOUND, NOT MENDED as worded before.
- Headset: UNKNOWN by name; the emulator is not a headset. Film drawn, an eye that leans, Vince's lean back after his raise, the drawn look of the ride and the landing's sound: NOT READ by name.
- The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.
- I sent nothing to any builder, owner, joiner, reader or the clerk.
