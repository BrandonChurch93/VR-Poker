# Loading with the network slowed, commit 456927045

`node tools/slownet.mjs` on Dec 15, 2026, 1:25 PM MT; this tree at 456927045, its dist as `npm run -s build` left it (Dec 15, 2026, 1:14 PM MT) and served from this machine: not the live address. Not the live address. Seconds are measures; the verdicts are by ticks and by the order of arrivals.

- PASS: the network was slowed, in a real browser: asked of the browser: 1600 kbit/s down, 750 kbit/s up, 150 ms of delay, the service worker passed by, nothing kept from before; measured: packs/audio-5.97409e0f.bin (7.6 MB) took 42.9 s, 1418 kbit/s; "Sit down" could be pressed 359.5 s after the page was asked for; the last file the page took arrived 85.7 s after the press
- PASS: No line is called before its sound and face are loaded: 26 lines started in 18000 ticks stepped at the game's own pace after a real click on "Sit down" (seed 1987); 24 of them while files were still arriving; none is marked not loaded by the page, and each one's voice file and face file had wholly arrived before the tick it started
- NOT MEASURED: no man is seen frozen while something loads: files were arriving over ticks 0 to 5127 of 18000; every tick asked for was stepped: yes; Donnie's state changed 57 times while files arrived (longest stretch without a change 288 ticks) and 143 times after (longest 152); Vince's state changed 43 times while files arrived (longest stretch without a change 300 ticks) and 92 times after (longest 228); Sal's state changed 53 times while files arrived (longest stretch without a change 348 ticks) and 99 times after (longest 300); the page drew 32 pictures in that time (longest wait between two 8397 ms, a measure of this machine's drawing). Whether a man is SEEN frozen is for an eye: stills out/work/qa68f/slownet/slow.loading.1.png, out/work/qa68f/slownet/slow.loading.2.png

Slowed network: FAIL, 1 of 3 lines not passed: 0 FAIL, 1 NOT MEASURED.

Stills: out/work/qa68f/slownet/slow.loading.1.png, out/work/qa68f/slownet/slow.loading.2.png
