PAPER.B7837.57: the cuff (carried from the light's builder, his paper 16, 845e72394a, STATED: "Donnie's rough cuff reads 43 px burnt, and it is paint, not light"). On paper: which material, which value burns, the least change in words. NOT TYPED.
The men's builder. 01:17 PM MT, Dec 14 (TZ=America/Boise date). A SUM on my own kept stills (python3, PIL and numpy, 12:55 to 1:04 PM) and a READ BY FILE of the rough body in place (python3, nothing written, 1:16 PM; forecast .56 pushed first). No start. It calls nothing MET. The stills are of a test process on scratch: not a headset, not the emulator, not film.

MISSES, MINE, FIRST
1. I wrote five views to /dev/shm for the sum, not the three my forecast named.
2. The box (x 2120 to 2460, y 980 to 1280 of the seat still) was placed BY EYE around Donnie's right wrist. Its counts move with the box.
3. V2 FELL as worded: the skin's red as stored is 163 and 173 of 255 (0.639 and 0.678), not 200 to 240. In the screen's own numbers that is 209 and 214, if the paint is stored linear as the file's form says; which it is I did not read in the loader.
4. Which points of the body are the wrist is NOT READ: I name the two skin paints by their colour, not by place.

THE SUM (MEASURED on three stills; px with a channel at 255 inside the box)
- t68404, seat, sheen 1: 47 px; one spot of 42 px at x 2165 to 2169, y 1061 to 1072. The light's builder's 43 is that spot to one px.
- t68404, seat, sheen 0.28: 233 px; one spot of 231 px at x 2153 to 2169, y 1055 to 1076.
- t38936, seat: 337 px; one spot of 332 px at x 2183 to 2205, y 1052 to 1089.
- In all three: the burnt px read about 255 / 162 / 131. ONLY RED is at 255. No px has every channel at 250 or more.
- WHERE: the spot is SKIN, the bare wrist right beside the cuff's edge. The cloth beside it (from x 2171 in the first still) reads 11 / 6 / 4, black, and is not burnt. So "the cuff" burns in name only: it is the wrist at the cuff.
- The close still of t38936 shows no cuff: not read there.
- NOT EXPLAINED: the spot is larger at sheen 0.28 than at sheen 1 (231 against 42 px). MEASURED; the cause is NOT READ.

BY FILE: THE MATERIAL (public/assets/men/donnie-body.rough.glb, 1,644,264 bytes, 3 materials, 3 parts)
- donnie_painted: the body, 5,187 points, painted by point (COLOR_0, 11 paints), base white, roughness 0.4, metal 0, no picture, no glow. src/scenes/donnie/built/wear.ts 37 names it; built/props.ts 350 turns the point paint on.
- Its paints, the 8 most common, as stored of 255: 2/2/2 (1,726 points, the dark cloth), 163/78/54 (962), 19/30/58 (662), 173/101/70 (376), 2/2/3 (368), 205/200/190 (312), 15/9/3 (260), 213/180/126 (179).
- THE SKIN, by colour: 163/78/54 and 173/101/70. Neither has red at 255 as painted; no paint of the body has.
- The other two materials: donnie_clay_standin_head (146 points, 0.665/0.385/0.270, the stand-in head: a head's, not opened further) and donnie_cloth_satin_cream (the sleeves' part, 1,016 points, 0.835/0.705/0.495, roughness 0.34). Whether the sleeves' part is drawn at that wrist is NOT READ; the cloth there reads black.
- There is NO material named for a cuff, in the file or in src/scenes/donnie.

WHICH VALUE BURNS
- The RED of the skin's paint under the room's warm light. Green and blue at the spot are far under (162, 131).
- A SUM on the first skin paint: green 78 of 255 as stored reads 162 on the screen: the light's gain on green there is about 1.18; on blue about 1.07. Red would need a gain of 1.57 or more to reach 255. So the light at that spot is about a third stronger in red than in green, on a paint whose red is already twice its green.
- SO, in my words: it is the paint AND the light together. The paint alone is not at 255; a white light of that strength would not burn it (0.639 x 1.18 = 0.75). I do not contradict the light's builder: of the two, the paint is the one that is red-heavy.
- HOW FAR OVER the red is cannot be read from a still: it is cut at 255. An exact number needs a read before the cut; none is granted.

THE LEAST CHANGE, IN WORDS (NOT TYPED; none of these is mine to type today)
- (a) THE PAINT: lower the red of the two skin paints in the body's file. That is a body file made in pipeline (not my folders; a head-like rule may hold). How much: NOT KNOWN from a clipped still; a first try would be the red times 0.85.
- (b) AT THE LOAD, in src/scenes/donnie/built/wear.ts or props.ts: scale the red of the points that carry those two paints. Smaller, in the men's folder, but it paints by matching two numbers: I do not advise it.
- (c) THE LIGHT'S: its grade's cap on the highlights. Not mine; said only.
- MY ADVICE: (a), with a read before the cut first, so the number is not guessed. Nothing is chosen by me.

EACH FORECAST: V1 STOOD (one painted material; two skin paints by colour; none at 255). V2 FELL as worded (miss 3).
NOT DONE, BY NAME: which points are the wrist; whether the paint is stored linear by the loader; the red before the cut; why sheen 0.28 burns more; the film body's cuff; anything drawn anew; a headset.
STANDING: nothing named, offered, laid, joined or mended; no bar MET; the sheen NOT CHOSEN (0.28 not typed); a sum and a read by file call nothing MET. Headset: UNKNOWN by name; the emulator is not a headset.
