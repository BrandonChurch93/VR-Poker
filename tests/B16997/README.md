# B16997 — three puffs and six knocks, physical rows only

On fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3, night.first live seed 2, list read, ordinary autoplay, the two actions already have the right physical counts and cadence. No event, registry, configuration, game state or public file needed a change. Record physical coverage against the existing effect names, not new F1 voice rows. The tobacco is not Sal breathing. Six one-shot taps are not a vocalization.

| Action start | Motion evidence | Actual sound ticks | Gaps in ticks |
|---|---|---|---|
| Donnie 7240 | Six knock marks, drumming active on all, alternating rail positions | table.fingertap 7248, 7257, 7266, 7275, 7284, 7292 | 9, 9, 9, 9, 8 |
| Sal 10496 | Three peaks 10512, 10540, 10568 | cigar.draw 10505, 10528, 10556 | 23, 28 |
| Sal 10868 | Three peaks 10884, 10912, 10940 | cigar.draw 10879, 10900, 10928 | 21, 28 |

Donnie’s marks come from the live action, not a new beat grid. At 60 Hz his spacing is 150 ms except the last 133.3 ms. Forces were 0.40, 0.50, 0.45, 0.55, 0.45, 0.35. The recorded gains include the normal level variation. The two fingers alternate on the mark order in src/scenes/donnie/built/drum.ts. The test checks the marks, gate and positioned events, not rendered skin contact.

Sal’s first draw occurs at rounded 5% of that variant’s action, the next two at the starts of the rising curves (+32 and +60 ticks). Three peaks appear at +16, +44 and +72 ticks: played steps 4, 11, 18 map to file steps 4, 11, 25. The file’s omitted peak never produced a fourth draw or the normal third variant’s extra slow draw. The first action left its tell eight ticks before scheduled end, after all three peaks; the second reached its end.

Every event was a nonlooping sound, not a line. The ordinary player used a fake WebAudio clock, real decoded Opus and MP3 buffers for the two effects and durations for unrelated files. Both codecs started one source for each event at offset zero on the next published draw even with two syncs per draw: 12 starts each, 24 total. Source lengths can overlap: 0.48 s taps and 1.15–1.48 s draws. That overlap is not a duplicate start. No listening, rendering or device claim. No voice assets attached to .13 or .44.

In results.ndjson, marks, active, actual, expected and peaks are action-relative. Events have absolute log ticks. The sink lists are Opus then MP3, each tuple holding ID, absolute draw, piece index, start slip in samples, source offset in samples and buffer length.

Run B16997=1 node_modules/.bin/vitest run tests/B16997/physical.test.mjs with the checkout's public effects. Dec 21 2026 MT: setup 12:47:11–12:47:33 (3 min estimate, 6 min cap); live check 12:47:50–12:48:07 (2 min estimate, 4 min cap), one test passed. Ended at 11089. Seed 5 fallback not needed. Two of three starts used.
