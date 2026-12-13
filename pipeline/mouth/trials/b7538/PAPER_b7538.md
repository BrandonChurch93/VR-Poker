# PAPER b7538: what the shadow group and film's head cost on rough, by file. Zero starts. A reading; nothing MET

Written 12:44 AM MT, Dec 13. The lead's ruling B7538 (5). No start was made. No head's file was opened (sizes by the pair's tree and by stat). Prints, pushed before this paper: out/files_1.txt and out/parts_1.txt (045c62e52), out/files2_1.txt (1efe3bee8). Words and forecast first: WORDS_b7538.md (151fd7453).
GUARD: no hash, count or name in B7538 differs from my paper.

## 1. Falls and faults, first

- (F7) FELL: of the 34 px, of no part on film's own map too: forecast 30 (22 to 34); came 0. On film's own map (b7390, pushed) the 34 px are gums 22, unsorted 6, not changed 6.
- (F8) FELL: film's own map holds no px of no part in the 66; there was nothing to read.
- (F1) FELL: the first reader's print came 429 lines (forecast 150; high 330).
- What (F7) does to my Report 515, said, not mended: my rule set still 2 (26.5) beside the rough head with the shadow (29.6) at the same 34 px. Those px lie on OTHER parts with film's head than with the rough head (section 4). So "3.1 of 3.8 went with the head's file" is a count of Lum at 34 places, not of one part under two heads. The rule's group stands as the print gave it and is worth less than I wrote.
- Fault, said, not mended: THREE readers where my words named TWO (files2_b7538.sh, pushed before it ran, run once).
- Fault, said, not mended: b7390's maps were pushed long before B7529; I did not set them beside my rule before the start of B7529.
- (F4) held by its range (255 by file against 253), but not to the letter: 3 turns by file give 765 letters, the prints say 759; the 6 between are not traced.

## 2. (i) What the shadow group costs on rough, as far as files tell

The group I turned on in b7419 and b7529 is two things: the men's three top lights made to cast (the copy's line 1068), and 9 meshes made to cast (head, eyeball_L, eyeball_R of the three men).

- The maps. READ: each top light's map is 512 px a side (config/look.json 54; set at src/world/lights.ts 936), three lights, so 786,432 px more; the lamp's own map on rough is 1,024 a side (lights.ts 1053), 1,048,576 px, drawn on rough already. On the pair the top lights cast on film alone (lights.ts 1068, 1074; look.json 61 says rough stays without them "at +0 draws").
- How often. READ: no line under src sets a shadow's autoUpdate or needsUpdate (src/capture/api.ts 179 to 180 set the pass on and its kind alone). By three.js 0.185 (WebGLShadowMap.js 86, 95, 170) every casting light's map is then drawn again at each draw of the scene. On rough a frame is 1 draw of the scene (api.ts 366). So: 3 maps more, each frame.
- What each top map holds. READ: his own head and body and the things on the table, and nothing else (lights.ts 995 to 1033; asked for at 1077 when the top lights cast). The lamp's map holds every caster in its sight (three.js WebGLShadowMap.js 515).
- The 9 meshes. READ: on rough they are out of the lamp's pass by src/faces/headcast.ts 65 to 75. With the group on, each is drawn once more in the lamp's map if in its sight, and once more in its own man's top map. So up to 18 draws more for the 9, a frame. STATED by count from the lines, not MEASURED.
- Besides the 9: each top map also draws his body, his held cards and the table's things. How many draws: NOT READ by any print of mine.
- Their triangles. READ in my prints: Vince's head 12,646 (rough head) or 50,600 (film's). Sal's head, Donnie's head and the six eyeballs: NOT READ (no head's file opened; my prints hold 1 of the 9). (F6) HELD at its low edge: 1 of 9.
- READ, another builder's measure on an older tree with older heads (headcast.ts 6 to 12): the five shapes back in the lamp's pass cost 1 draw and 12,366 triangles a frame at 342 of 343 frames, 2 draws and 25,012 at one. Not mine; not on the pair's heads.
- The rough frame's shares. READ (config/showcase.json 1347 to 1382; "STATED starting numbers for a Quest 3 browser, not measured"): draws sum to 100, triangles to 199,100, both passes counted; each man 12 draws and 25,000 triangles; his head 4 draws and 14,000 triangles. The share names no draw for a head in a shadow pass and no top map.
- The vertex letters. MEASURED in the prints: 20,750 with the group off, 21,509 on: 759 more, 253 a light for 3 lights. By file: three.js's shadowmap_vertex.glsl.js lines 63 to 73, the spot lights' loop, written out once more for each casting spot light (WebGLProgram.js 216, 222, 280 to 296). One turn is 276 letters as the file has it, 255 with the light count as one digit. Cost in letters is small; what a turn costs in time: no file tells.

## 3. (ii) What film's head costs on rough, by file

| | rough head | film's head | times |
|---|---|---|---|
| bytes (the pair's tree; stat) | 3,539,896 | 9,989,532 | 2.82 |
| points (my prints b7493, b7529) | 7,439 | 28,273 | 3.80 |
| triangles | 12,646 | 50,600 | 4.00 |
| shapes | 68 | 68 | 1.00 |
| materials; head meshes | 1; 1 | 1; 1 | 1.00 |

- (F5) HELD: 3.54 MB (forecast 3.0; 1.5 to 5.0); 2.82 times (3.3; 2.0 to 6.7).
- Against the share (showcase.json 1363 to 1366): the head's whole share is 14,000 triangles. The rough head's skin mesh is 12,646 (0.90 of it); film's is 50,600: 3.61 times the head's share, 2.02 times a man's whole 25,000. In the main pass alone.
- With the group on, a head is counted in three passes (main, the lamp's map, his own top map): 37,938 triangles for the rough head, 151,800 for film's, if it is in the lamp's sight. STATED by sum; not MEASURED.
- The shapes. READ (three.js WebGLMorphtargets.js 34 to 52): the shapes are held as one picture of points by shapes, 16 bytes a point a shape for places alone and twice that if the shapes carry normals. Rough head: 8,093,632 B (7.7 MB) at the least. Film's: 30,761,024 B (29.3 MB) at the least. Whether the shapes carry normals: NOT READ (the file is not opened).
- Draws: one material and one head mesh on both, so 1 draw in the main pass by file; b6697 MEASURED 1 for the rough head. For film's head on rough: NOT MEASURED.

## 4. (iii) Whether the 34 px lie on the same parts with film's head

- The three stills cannot name a part: they are plain stills and hold no part's mark. My word.
- What they do tell is place. MEASURED: in a window of 101 by 101 px, still 2 fits the kept film still best with no shift: mean Lum apart 1.58 at (0, 0), next best 5.25 at (-1, 0). Against the rough head with the shadow: 7.49 at (0, 0). (F9) HELD. 25 of the 34 px hold film's own bytes; 1 of the 34 holds the rough head's.
- So film's head lies on the rough page where it lies on film's page, to the px. And film's own map (b7390) says what those px are there: gums 22, unsorted 6, not changed 6; none is of no part. On rough's map (the rough head) all 34 are of no part.
- My answer: by the place and by b7390's two maps, the 34 px do NOT lie on the same parts with film's head as with the rough head. Not MEASURED on this page itself: no parts still was drawn of the rough page with film's head.
- By film's own map, still 2 beside the film still, MEASURED: gums 51 px, Lum 24.1 and 24.1 (44 of 51 the same bytes); not changed 6 px, 28.2 and 28.1; unsorted 8 px, 39.1 and 36.1; tongue 1 px, 33.8 and 32.9. No cause named.

## 5. (iv) What no file can tell, and the ONE start that would read it. NAMED; NOT granted; not asked for here

No file tells:
- the time a frame takes on the headset with the group on, or with film's head. No start of mine reads that either: this machine's shell is not the headset. UNKNOWN; it hangs on the headset's time number.
- the draws and triangles a frame as the renderer counts them on rough, the group off and on;
- which of the 9 meshes are in the lamp's sight at a frame, and how many draws each top map makes besides them;
- the triangles of Sal's head, Donnie's head and the six eyeballs (without a head's file opened);
- what the page holds in memory (pictures, shapes);
- the parts under the 34 px on the rough page with film's head.

The ONE start: ONE rough page from /tmp/b7419 as kept (its one line 1068, no new line), the pair's own rough heads (Vince's by route as in b7419), night.first, C6.21, frame 46, the seat's eye. Three draws: as it stands; the group on; put back. After each, the renderer's own counts are read (draws, triangles, programs, pictures, shapes held), and once the triangles of each of the 9 meshes as the page holds them. One still each, to show the page is b7419's (the bytes 9da0ca59754e210a, 88500a4f796997e1, 9da0ca59754e210a).
- Seconds: 58; low 42; high 95; bound 112. Processes left 0. Root's free least 1,930 MB. About 5 MB under /dev/shm.
- Forecast I would push first: draws more with the group on 14 (8 to 30); triangles more 45,000 (20,000 to 120,000).
- It would not read: time on the headset; film's head's counts (a second page; not named); the parts under the 34 px (a parts page; not named).

## 6. The forecast's rows

| row | forecast (low to high) | came | |
|---|---|---|---|
| F1 | first print 150 lines (50 to 330) | 429 | FELL |
| F2 | top lights' map 1,024 a side (512 to 2,048); three | 512; three | HELD at the low edge |
| F3 | drawn each frame; no line holds it back | so, by file | HELD |
| F4 | one more light's letters by file 253 (150 to 400) | 255; not to the letter (765 against 759) | HELD |
| F5 | rough head 3.0 MB (1.5 to 5.0); 3.3 times (2.0 to 6.7) | 3.54 MB; 2.82 | HELD |
| F6 | triangles found for 3 of the 9 meshes (1 to 9) | 1 | HELD at the low edge |
| F7 | of the 34, no part on film's own map 30 (22 to 34) | 0 | FELL |
| F8 | still 2 on film's own no-part px, Lum 26.0 (24.5 to 28.0) | no such px | FELL |
| F9 | best shift of still 2 on the film still (0, 0) | (0, 0); 1.58 against 5.25 | HELD |
| F10 | seconds 6 (1 to 40) and 2 (0.5 to 15); root moves under 2 MB | 2 and 0.5; root 1,936 MB before and after | HELD |

## 7. Standing

4 (b) of B7445 on paper, not granted. B588 (1) not moved. A reading; no mend; no cause named. Nothing MET. (D6) NOT MET c2, c3, c4; (D7) NOT MET c1 to c4 as worded. Limit of 32 not changed. No start. No line under src. No head's file opened or changed. No process stopped; /tmp/wt26 and its vite as they are; no tool of mine asks port 4607. No word to another builder or reader. Found, not mended: the list of PAPER_b7445.md; /tmp/b7419 (18 links, kept); the vite of /tmp/wt26. Nothing named for placing, placed, offered or laid.

## 8. Added 12:44 AM MT: one wording set right; nothing above is changed

- Section 2 says my prints hold the triangles of 1 of the 9 meshes. What was read: the three page prints (b7493, b7511, b7529) hold the head's alone; of my papers the reader printed 14 lines and no more, and none of the 14 names an eyeball. Whether another paper of mine holds an eyeball's triangles: NOT READ.
