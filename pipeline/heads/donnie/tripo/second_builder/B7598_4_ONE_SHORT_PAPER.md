# B7598 4: memory at the stop, the grey's text, the start I would ask
(written 3:04 AM MT Dec 13; zero starts; by file and from prints I hold)

The second builder of Donnie's head. No start, no draw, no file of
another's changed, no approved copy opened. Nothing here is MET.

## Misses first

1. WHICH PROCESS held the memory: the print does NOT say. My tool reads
   MemAvailable alone, once a second. UNKNOWN.
2. The lead's guess (a fresh browser for each text) is NOT borne out by
   my prints as the cause: B7577's third and fourth loads in one browser
   were ready at 3,219 and 3,173 MB, and on Dec 12 a FIRST run in a fresh
   browser, no text changed (b7305), was ready at 2,659 MB and stopped at
   1,592 MB. So what I change below does not prove memory will hold.
3. The grey's text at four times was NEVER SERVED: the start stopped
   before G4. (ii) is answered from my env file, not from a served text.
4. My stop rule left B2 with no still 27.6 s after it was ready; in seven
   other runs the least came 12 to 22 s after ready, so B2 was SLOW too.

## (i) Memory available, from the record (b7591_one_start.record.json)

| at | seconds | MB |
|---|---|---|
| the start | 0 | 5,074 |
| W ready | 13.4 | 3,418 |
| W's least | 27.1 | 2,270 |
| W drawn (end of the wrap) | 113.1 | 2,476 |
| C before its load | | 3,429 |
| C ready | 123.5 | 3,361 |
| C's least | 135.2 | 2,217 |
| C drawn (end of the cone) | 221.2 | 2,500 |
| B2 before its load | | 3,385 |
| B2 ready | 231.9 | 2,481 |
| the stop (least) | 259.5 | 1,599 |
| the gauge after it | 259.6 | 1,583 |

What differs: B2's LOAD took 904 MB (C's 68; B7577's third and fourth
148 and 135). After ready B2 fell 882 MB more, like any run (1,148,
1,084, 1,073, 1,085, 1,067 in five other runs). From before its load to
its least B2 took 565 to 574 MB more than a like run, and was still
falling. Root free stayed 2,122 MB. Read after, at 3:02 AM: no file by
another under /tmp, /dev/shm or the workspace was written from 2:53:30
to 2:56:30 AM; no large process runs now. That names nothing.

## (ii) The grey at lights.ts 969

In b7591_env.sh the text is
new THREE.Color(3.269948, 3.269948, 3.269948): a colour of three numbers,
each over 1, NOT a hex string. By file (three 0.185.0, Color.js 171 to
173 and 227 to 233) three numbers go to setRGB, which stores them as
given; no clamp there. The built-in G of the same shape (0.817487 three
times) was served and drawn under B7372. Whether anything after Color
clamps a light over 1: not read by me.

## (iii) The start I would ask (NOT granted; not run)

b7598_start.sh (parsed by bash -n only): ONE command, TWO launches one
after the other, never two at once. If the lead counts launches, it is
two starts and I ask it as such. What I change:
- each text alone in its own fresh browser and server (one run each);
- G4 FIRST, then B2, so a second stop in B2 cannot cost G4;
- before each launch pgrep 0, memory 4,900 MB or more, root 1,640 MB or
  more, else NOT LAUNCHED and it ends;
- a watch every 2 s: memory and the three largest processes by name, so
  a fall names its process;
- my stop rule stays 1,600 MB.
By the prints a first run's least is 2,244 to 2,332 MB: 644 to 732 MB
over the stop rule, against B2's excess of 565 to 574 MB and falling.
If that excess is B2's own, B2 may stop again; then the watch says who.
One more thing holds memory: /dev/shm's x, f and t (747, 549, 330 MB =
1,626 MB). B7308 1 says they stay; I ask nothing on them.

Seconds: low 222, high 250; bound 312 (the script's limits sum to 310).
Memory's least, each launch: low 2,150, high 2,400 MB. Each FALLS
outside. Forecast (reckoned values in brackets, b7586_reckoning):

| text | PATCH level | PATCH H | CHEEK level | CHEEK H | CHEEK clipped |
|---|---|---|---|---|---|
| G4 | 0.40 to 0.46 (0.4280) | 1.80 to 1.96 (1.8816) | 0.92 to 1.07 (0.9944) | 1.43 to 1.56 (1.4936) | over 1,077 |
| B2 | 0.22 to 0.26 (0.2384) | 2.75 to 2.91 (2.8324) | 0.66 to 0.76 (0.7097) | 1.67 to 1.82 (1.7474) | over 924 |

Each part FALLS outside its range; the clipped part FALLS at or under
its floor; the PATCH's clipped px FALL on over 5 (forecast 0). A level
under its range says the bounce's 76 percent or my tone chain is off;
an H outside with the level inside says the colour model is off.
Both texts burn the cheek and the room: readings, not mends.

## Guard

Hashes, counts and names in B7598: nothing differs from my papers. Its
4 (ii) says "your served text": G4 was not served (miss 3).
