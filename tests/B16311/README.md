# B16311 — what overlaps the saved low-margin windows?

Keep the current mix. The clearest mid-sentence review target is E1.21 at 10.6–11.0 s (+7.65 dB): the timing covers 239 ms of “talk about the” alongside wool, satin, a glass set down and a fan tick. A1.10 at 36.6–37.0 s (+4.22 dB) has 247 ms of “new guy.” and 100 ms concurrent with a fingertap, but none concurrent with the fan tick. Both show nonzero visemes in all 24 face frames. This does not prove which source, if any, masks speech.

For a possible repeated effect, listen to A3.10 at 114.6–115.0 s (+6.65 dB) before considering any change. Six fingertap plays intersect that window, five overlap the timed final “you.” and two cover all 240 ms of it. Their starts are ticks 6854, 6863, 6872, 6881, 6890 and 6898. These are separate overlapping play intervals, not six loud attacks on one syllable. The card pickup in the same window misses that word. The log marks these taps as turned down during speech. D4.05 at 29.7–30.1 s (+1.28 dB) has 220 ms of “Florida.” coinciding with peanut.bowl. A1.06 at 165.4–165.8 s (−2.04 dB) has 259 ms of final “dream.” with only a fan tick beyond radio and continuous beds. Do not dismiss every ending as decay or infer a common effects problem.

## Limits

The documented whole-line check still passes 44/44. No window was reclassified as a pass. Overlapping 400 ms windows advance by 100 ms. The 44 individual line summaries report 171 below 10 dB out of 1,009 windows with nonzero voice energy. They retain just one minimum per affected line: 37 timestamps, leaving 134 misses unlocated. The separate aggregate inside-line statistic (82.53% at or above 10 dB of 1,036) uses a −70 LUFS floor and merged voice intervals, so it is not the same population. See [the stock mixer](../../tools/lib/mixer.mjs#L880-L919). Its global low at 54.7–55.1 s starts between G4.21 (ends 53.507) and G4.22 (starts 55.050); only its final 50 ms reach the latter file.

Of 37 saved minima, seven have ≥200 ms of aligned words, 22 have some but under 200 ms and eight have none. This split is for review only. G4.21 and G4.22 minima coincide with neither timed words nor the extinguisher rows. F1.03 is a nonlexical sound with pulse animation. A gap in word timing cannot distinguish a breath, deliberate pause, sustained consonant, room decay or alignment error. Face data also derive from the performance timing, not independent acoustic evidence. No isolated energies per effect or speech-only waveforms are in the records.

## Method and provenance

Read-only joins on the retained B16289 records at `a5cafe3f5b4ae578cb8ac774efe3182dc63be3f2`, tree `8ff94b7304a1f567dd63456a6a474b8ec25b9c32`. The README for B16289 lives on its [separate evidence branch](https://github.com/BrandonChurch93/VR-Poker/blob/69bdd25dd53eaefbdf7fbc5b5ab670dae53ff045/tests/B16289/README.md). SHA-256: take `701e14a49973b2a4d8aabe7242d1cd085dfdd06311e0598a2f714f277f9b98f7`, mix record `d468dca6eedc10dfb733c8e225b1c89226220a703d466169044dbf9f6aa2d398`, shipped manifest `82f6f9575137270e0d1c84360208fa6b4160b336a1e2653987e8949b7107866f`. No rerender, audio extraction or listening test.

- For each saved minimum, intersect [start, start + 0.4) with passed manifest word intervals offset by line tick / 60. Separately intersect the face file's word frame pairs as half-open intervals at 60 Hz. Round totals to ms. V shows frames out of 24 with any positive decoded viseme byte / those also touching a timed word. Face frames refer to source animation, not observed draws.
- Each source entry shows ms of play inside the window / ms coincident with aligned word spans. Start at max(0, startSample / 48000 if present, else tick / 60), then add the recorded played seconds. A play may include silence, a fade or padding. Do not sum overlapping sources. Omit the four full-duration beds (room tone, fan motor, neon, street). IYA and NB denote the two radio rows in order. No relative contribution or causality is inferred.

| Cue | Start s | Min dB | Misses on line | Word ms | Face word ms | V | Face route | Concurrent nonvoice plays, ms |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| E1.14 | 3 | -5.82 | 9 | 81 | 133 | 15/7 | letters | IYA:400/81, cloth.wool:400/81, fan.tick:313/81 |
| E1.20 | 7.8 | 8.12 | 3 | 81 | 100 | 16/6 | letters | IYA:400/81, cloth.leather:400/81, cloth.wool:400/81, fan.tick:180/81, cloth.satin:150/81 |
| E1.21 | 10.6 | 7.65 | 5 | 239 | 233 | 24/16 | letters | IYA:400/239, cloth.satin:207/86, cloth.wool:400/239, glass.down_felt:273/152, fan.tick:180/135 |
| E1.22 | 15.3 | -1.22 | 7 | 116 | 117 | 13/7 | letters | IYA:400/116 |
| E2.01 | 22.5 | -24.32 | 17 | 3 | 0 | 14/1 | letters | IYA:400/3, fan.tick:180/0, lighter.open:67/0, lighter.strike:67/0, lighter.flame:67/0 |
| C9.01 | 25.5 | 7.85 | 1 | 76 | 83 | 13/5 | letters | IYA:400/76, fan.tick:400/76 |
| D4.05 | 29.7 | 1.28 | 5 | 220 | 217 | 21/14 | letters | IYA:400/220, peanut.bowl:400/220 |
| D4.03 | 32 | 3.7 | 2 | 113 | 117 | 15/7 | letters | IYA:400/113, cloth.satin:400/113, fan.tick:180/97 |
| C6.01 | 32.5 | 9.98 | 1 | 221 | 217 | 24/14 | letters | IYA:400/221, cloth.satin:253/219 |
| A1.10 | 36.6 | 4.22 | 5 | 247 | 250 | 24/15 | letters | IYA:400/247, fan.tick:47/0, table.fingertap:100/100 |
| C6.02 | 39.9 | -0.59 | 3 | 18 | 17 | 13/2 | letters | IYA:400/18, fan.tick:180/0, menu.tap:117/18 |
| G1.01 | 44.2 | -4.01 | 6 | 65 | 67 | 17/4 | letters | IYA:400/65, fan.tick:7/7, shop.under:383/48 |
| G4.21 | 51.8 | -8.61 | 9 | 0 | 0 | 6/0 | letters | NB:400/0, cloth.wool:400/0, fan.tick:180/0 |
| G4.22 | 55.9 | -20.5 | 6 | 0 | 0 | 5/0 | letters | NB:400/0, fan.tick:190/0, cloth.wool:167/0 |
| A2.01 | 66 | 2.43 | 3 | 90 | 83 | 14/6 | letters | NB:400/90, cards.riffle:400/90 |
| A6.08 | 78.1 | 4.44 | 1 | 64 | 67 | 12/4 | letters | NB:400/64, cloth.wool:400/64, table.knock:333/0 |
| E2.02 | 81.8 | -29.4 | 9 | 0 | 0 | 8/0 | letters | NB:400/0, cloth.wool:220/0, fan.tick:180/0 |
| B1.03 | 85.8 | 5.3 | 2 | 181 | 183 | 24/12 | letters | NB:400/181 |
| A6.01 | 89.2 | -4.33 | 2 | 0 | 0 | 7/0 | letters | NB:400/0, table.knock:400/0, fan.tick:190/0 |
| A5.01 | 91.4 | -3.29 | 3 | 109 | 117 | 15/7 | letters | NB:400/109 |
| E2.04 | 98.2 | -8.92 | 7 | 65 | 67 | 13/4 | letters | NB:400/65 |
| A5.26 | 101.1 | 3.46 | 3 | 168 | 167 | 18/11 | letters | NB:400/168, fan.tick:150/0 |
| A5.22 | 105.9 | -4.67 | 2 | 83 | 83 | 13/5 | letters | NB:400/83, cards.deal:7/7, fan.tick:80/80 |
| E2.05 | 109.9 | -1.61 | 12 | 18 | 17 | 7/2 | letters | NB:400/18, fan.tick:80/18 |
| A3.10 | 114.6 | 6.65 | 2 | 240 | 250 | 24/15 | letters | NB:400/240, table.fingertap:113/90, table.fingertap:263/240, table.fingertap:400/240, fan.tick:317/180, table.fingertap:317/180, table.fingertap:167/30, cards.pickup:117/0, table.fingertap:33/0 |
| A6.70 | 124.9 | 7.97 | 1 | 0 | 0 | 6/0 | letters | NB:400/0 |
| A6.33 | 129.1 | -13.98 | 7 | 2 | 0 | 14/1 | letters | NB:400/2, fan.tick:150/0 |
| A7.01 | 131.3 | -14.97 | 2 | 93 | 100 | 14/6 | letters | NB:400/93, fan.tick:13/13 |
| A9.11 | 133.3 | 6.55 | 1 | 83 | 83 | 13/5 | letters | NB:400/83, fan.tick:350/33 |
| A8.01 | 136.5 | 8.88 | 1 | 313 | 317 | 24/19 | letters | NB:400/313, fan.tick:147/147 |
| B7.11 | 137.6 | 2.91 | 3 | 130 | 133 | 16/8 | letters | NB:400/130 |
| A9.07 | 140.6 | 7.86 | 1 | 99 | 100 | 14/6 | letters | NB:400/99, fan.tick:47/47, cards.flip:113/99 |
| F1.03 | 145.1 | -13.32 | 9 | 0 | 0 | 0/0 | pulses | NB:400/0, fan.tick:150/0 |
| A7.13 | 151.5 | 4.18 | 3 | 57 | 50 | 12/4 | letters | NB:400/57 |
| B3.05 | 156.8 | -7.94 | 7 | 0 | 0 | 2/0 | letters | NB:400/0 |
| B3.07 | 159.5 | -15.08 | 8 | 0 | 0 | 0/0 | letters | NB:400/0, street.car_pass:400/0, money.rake:400/0 |
| A1.06 | 165.4 | -2.04 | 3 | 259 | 267 | 24/16 | letters | NB:400/259, fan.tick:130/130 |
