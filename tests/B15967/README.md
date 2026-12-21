# B15967 · Native-key hand, offline event preview

The [stereo WAV](B15970-event-preview.wav) covers the entire 149.650-second game-clock visit, opening through farewell. This is a separate offline mix of a stepped game’s unmodified requests, not a browser recording, a stock take, a claim of listening, or a device test. The [native Web Audio observations](https://github.com/BrandonChurch93/VR-Poker/blob/1f82b0f427abf75f168b7fc15d08d1f79e472df1/tests/B15970/observed/webaudio-api.json) contain only 16 start calls; these are not the 248 plays rendered below. Timing advances by game ticks, not elapsed wall time.

Music: [“Apero Hour”](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700070) Kevin MacLeod (incompetech.com). Licensed under [Creative Commons: By Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Excerpted, level-adjusted, radio-filtered, spatialized and mixed with gameplay ([game credits](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/ASSETS.md#L23-L29)).

## Record

- [J](https://github.com/BrandonChurch93/VR-Poker/commit/0df5bb02224f0ceb82410a564d7eed6f2e5b9648) tree 0b3255a5d5612a365140adafb3733f6224f16dec. [B15970 observations](https://github.com/BrandonChurch93/VR-Poker/tree/1f82b0f427abf75f168b7fc15d08d1f79e472df1/tests/B15970/observed) of the [sealed package](https://github.com/BrandonChurch93/VR-Poker/blob/1f82b0f427abf75f168b7fc15d08d1f79e472df1/tests/B15970/PACKAGE.md). Native keys, night.first, seed 17, autoplay off. All 8,980 ordered poses with nondecreasing timestamps and exact prefix counts, ticks 0–8979 inclusive. Four initial beds present before seating ([init](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/sound/system.ts#L866-L878)); radio and greeting first seen after stepping tick 0. Hand 1 ended tick 8044, observed state 8045. No inserted ticks, resimulation, realignment or new calls.
- [Observer 90e1595c1](https://github.com/BrandonChurch93/VR-Poker/blob/90e1595c1132d689e867cfa4fb00bcc5682148d1/tests/B15967/preview.mjs) first and only run Dec 21, 2026, 01:36:11 MT. With evidence commit fetched locally: `timeout --signal=KILL 180s node tests/B15967/preview.mjs 1f82b0f427abf75f168b7fc15d08d1f79e472df1`. Process group 14543, estimate 90 s, 25.829 s real, exit 0. Inside observer 16,073,175,040 bytes disk and 7,369,015,296 bytes RAM available. Initial observer draft corrected before launch for the four initial beds and event vs observation tick. No second mix.
- [Stock mixer](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/tools/mix.mjs#L484-L524) with shipped:true, unchanged config. An in-memory dispatch token routes exact event rows with measured head positions; no invented producer metadata, no shop.under. The mixer assumes facing −Z, not actual quaternion, and does not model live device, loader latency, panner movements between row changes or frame pacing. The count is 250 events: 248 plays, 1 stop and 1 set. All 96 used inputs are tracked shipped Opus files with matching SHA-256. No missing, silent, skipped or unmeasured voice rows. No new credits; historical 25,407/25,000.
- Original [stock PCM16 writer](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/tools/lib/mixer.mjs#L962-L981), 48 kHz, 2 channels, 7,183,200 frames, 28,732,844 bytes. SHA-256 `184e7891960c6166fbb630d1ee9a14ef83331127aff2b76df5c930f222dfa2f4`. [Full receipt](receipt.json) SHA-256 `e9f1f2c88e67194c3aced7d31dd035a8db0c2b08224fab2a1b75f7125cf0ffd3`. Files copied byte-for-byte from the fresh output directory.

## Measurements and limits

Stock result: −19.06 LUFS, −1.01 dBTP, held by peak. Independent FFmpeg loudnorm input measurement on the written WAV: −19.08 LUFS, −1.01 dBTP. **Outside the −18 ±0.5 LU range** despite the stock program check allowing the peak hold. No further processing or level change.

Voice over everything else: +15.60 dB aggregate, all 50 file intervals ≥10 dB, lowest A13.04 +12.32 dB. Only 73.48% of 1,233 overlapping 400 ms voice blocks reached +10 dB, 82.47% of 981 wholly inside lines. Lowest block −36.35 dB at 77.4 s. These blocks include pauses. The [metric](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/tools/lib/mixer.mjs#L846-L860) uses the whole voice bus, not isolated actors or intelligibility. Three interval pairs overlap slightly: A6.11/B1.04, A10.18/A13.01 and A13.04/B3.05.

## Cue sheet

All 50 event starts agree with the mixer's intervals within its millisecond rounding. The 49 caption strings come from [script/lines.json](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/script/lines.json) by ID, each with a matching observed talk start. They are not transcriptions, screen observations or phoneme timings. Leave F1.29 uncaptioned: a wordless sound. The dB column measures voice over all other buses during the interval.

D4.05 stops at word boundary tick 3648 (60.800 s), not its scheduled end. [Florida.](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/public/audio/opus/voice/D4.05.json) ends at 2.120 s in the sidecar, 13.333 ms before the stop; the mixer allows a 50 ms stop fade. [E9.05](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/public/audio/opus/voice/E9.05.json) begins at frame 7,119,200. Its final word ends at relative 1.117 s by wordTimes (149.433667 s absolute). The 1.32 s file ends at exclusive frame 7,182,560, 640 frames before the WAV ends, 160 frames before the stock 10 ms end fade begins. No voice file reaches the end boundary.

| ID | Tick | Preview seconds | Speaker | Script caption | dB |
|---|---:|---:|---|---|---:|
| E1.01 | 0 | 0.000–3.990 | Donnie | There he is! Guys, this is my buddy I was telling you about. | 15.34 |
| E1.02 | 251 | 4.183–5.253 | Sal | The one with the money? | 14.34 |
| E1.03 | 360 | 6.000–8.890 | Donnie | The one who... yeah, that one. | 12.68 |
| E1.04 | 545 | 9.083–14.913 | Sal | Sit! You're sitting, good. I'm Sal — my bar, my table, my deck. | 15.17 |
| E1.05 | 907 | 15.117–16.047 | Sal | That's Vince. | 17.41 |
| E1.06 | 1008 | 16.800–17.590 | Vince | Pal. | 14.82 |
| E1.07 | 1067 | 17.783–20.263 | Sal | The kid you know. Sorry about that. | 17.62 |
| E1.08 | 1228 | 20.467–22.912 | Donnie | Uncle Sal! | 17.90 |
| E1.09 | 1420 | 23.667–25.507 | Sal | Kid, your friend got a name? | 17.67 |
| E1.10 | 1542 | 25.700–27.460 | Donnie | Sure he's got a name. | 18.35 |
| E1.11 | 1693 | 28.217–29.207 | Vince | What is it? | 18.23 |
| E1.12 | 1872 | 31.200–33.135 | Donnie | I just call him pal. | 18.85 |
| E1.13 | 2000 | 33.333–34.613 | Sal | New guy it is. | 18.27 |
| E1.14 | 2122 | 35.367–39.742 | Sal | Five-card draw, that's two hundred in front of you. Every stack is ten bucks. | 17.70 |
| E1.19 | 2397 | 39.950–41.830 | Vince | And don't touch the pot. | 16.31 |
| E1.20 | 2522 | 42.033–44.333 | Donnie | Yeah, the last guy touched the pot. | 17.68 |
| E1.21 | 2672 | 44.533–46.573 | Sal | We don't talk about the last guy. | 14.49 |
| E1.22 | 2839 | 47.317–51.577 | Sal | You forget what beats what, there's a card by your elbow. Or check your watch. | 18.81 |
| E1.23 | 3140 | 52.333–53.663 | Sal | Alright, ante up! | 19.19 |
| E2.01 | 3220 | 53.667–58.467 | Sal | See the line on the felt? Push one stack past it. That's your ante. | 15.26 |
| D4.05 | 3520 | 58.667–60.800 | Donnie | I heard he doesn't even like Florida. | 14.02 |
| A2.01 | 3648 | 60.800–63.160 | Sal | Five-card draw, nothing wild. | 15.24 |
| A6.11 | 4383 | 73.050–76.170 | Donnie | Check, I'm setting a trap — forget I said that. | 14.69 |
| B1.04 | 4570 | 76.167–77.527 | Sal | New guy bets. | 14.27 |
| A6.29 | 4826 | 80.433–81.073 | Sal | Call. | 12.97 |
| A6.79 | 5019 | 83.650–87.100 | Donnie | Aw, come on — out. | 18.16 |
| A5.01 | 5238 | 87.300–88.780 | Sal | Cards, how many? | 19.43 |
| A5.26 | 5328 | 88.800–90.050 | Sal | One for the new guy. | 17.70 |
| A5.09 | 5448 | 90.800–91.670 | Vince | Three. | 15.73 |
| A5.22 | 5571 | 92.850–94.500 | Sal | Dealer takes three. | 17.69 |
| E2.05 | 5715 | 95.250–100.500 | Sal | After the draw it's two stacks a bet. That's when it hurts. | 16.57 |
| B1.06 | 6030 | 100.500–103.320 | Sal | Bet from the new guy. Look at him go. | 19.07 |
| F1.29 | 6250 | 104.167–105.177 | Vince |  | 15.12 |
| A6.33 | 6354 | 105.900–109.633 | Sal | I'm in, it's all my money anyway. You're just holding it. | 17.16 |
| B1.09 | 6578 | 109.633–111.933 | Sal | New guy pays to see it. | 17.84 |
| A7.05 | 6728 | 112.133–114.267 | Sal | Moment of truth. | 18.34 |
| A8.03 | 6856 | 114.267–115.457 | Sal | Pair for the new guy. | 18.30 |
| A9.16 | 6972 | 116.200–118.360 | Vince | Two pair. Is that good? | 18.70 |
| A9.07 | 7114 | 118.567–119.357 | Sal | Pair. | 16.18 |
| A7.08 | 7237 | 120.617–121.697 | Sal | Vince takes it. | 18.58 |
| A10.18 | 7302 | 121.700–123.520 | Vince | That pays for the jacket. | 18.37 |
| A13.01 | 7411 | 123.517–125.007 | Sal | Who dealt this? | 16.33 |
| A13.04 | 7512 | 125.200–126.290 | Vince | You did. | 12.32 |
| B3.05 | 7577 | 126.283–131.733 | Sal | Ohh, that one stung. I felt it from here. | 14.74 |
| B3.07 | 7949 | 132.483–134.723 | Vince | Should have folded. | 13.28 |
| A1.01 | 8164 | 136.067–137.047 | Sal | Ante up. | 13.57 |
| B11.05 | 8254 | 137.567–139.600 | Sal | You got somewhere to be, new guy? | 14.24 |
| E9.03 | 8376 | 139.600–143.410 | Sal | Tell nobody about this place. Tell them it's a laundromat. | 13.39 |
| E9.04 | 8617 | 143.617–147.567 | Donnie | Later, pal! Call me! ...You don't have my number. I'll call you. | 13.84 |
| E9.05 | 8899 | 148.317–149.637 | Vince | Next week, pal. | 13.53 |
