# B15771 | Expired speech with a word marker, no file lag

RED on BH c69f231d063abafb53430f3dfd9cfc36d78a1c8b. Donnie's already-started D1.11 returned at the frozen sample after both deadlines. This occurred on an ordinary [writer sequence](README.md), without a requested line, forced stop or file hold. The unmarked Sal cue, prompt returns and genuine held-word completion passed.

Second start only, [frozen protocol](REPLAY.md), code 10747973dded0b59d2b8822af4027613755fad4b. [Raw result](second.json), SHA-256 986fd885975383cb70473845b23a14ddf7447aaae390598b0d9c15a8938093ef. All 30 arms completed in one process, Chromium 159.0.8154.6. Exit 1; 10.917 s real, 2.219 s user, 0.791 s sys (30/60 s). Minimum free per arm 18,121,822,208 bytes. First run was writer only (22.774 s, exit 0); no writer rerun. No product edits, service or paid generation.

## Stale D1.11 measured on the direct feed and guarded stereo

Voice start frame 19200, native offset 0, measured behindTicks 0. Permission retry at frame 48000; audio held at 0.600 s into D1.11 while game time reached tick 15814. Original natural end 15801; stop at 15769, four-tick fade, elapsed 44 ticks. Vince's C14.07 was still current. The table reports direct pair minus matched Vince; ears additionally remove the natural history. Sample bounds use −75 dBFS, scheduled stops are exclusive and levels are peak dBFS.

| Route | Draw frame | Old first / last | Native fade interval | Direct | L / R |
|---|---:|---:|---:|---:|---:|
| Opus | 48000 | 48000 / 51196 | [48000,51200) | −18.71 | −23.48 / −20.62 |
| MP3 | 48000 | 48000 / 51196 | [48000,51200) | −18.52 | −23.40 / −19.86 |
| Opus | 52864 | 48000 / 56025 | [52864,56064) | −5.32 | −21.02 / −10.11 |
| MP3 | 52864 | 48000 / 56037 | [52864,56064) | −7.31 | −20.96 / −10.54 |

The delayed draw yielded 4864 frames (101.333 ms at 48 kHz) of the unattenuated frozen donor before the 3200-frame (66.667 ms) fade. Zero-lag correlation exceeded 0.9999999999998 for those prefixes and all four fades. Residual on the direct feed after each scheduled end was zero. The 12 faults are these four stale cases, direct and both early ears only. Late stereo, starts, source gains, guard and codec checks passed. Worst full-render true peak −1.22 dBTP.

### Energy overlap is not proof of simultaneous speech

Vince started at offset 0.733333 s on immediate draw or 0.833333 s on delayed draw. In the shipped timing the prior word ends at 0.623 s and the next starts at 1.367 s. Both direct signals exceeded .001 on 2155 / 2187 samples (Opus / MP3 immediate) and 1342 / 1291 samples (delayed). Vince alone peaked at −35.65 / −36.02 and −42.54 / −41.69 dBFS respectively during the fade. These samples support concurrent energy, not overlapping spoken words. There is no listening claim.

## Positive controls and scope

- Current cuts: both lines on both routes retained the scheduled fall from frame 48000 to 51200. Donnie's and Sal's fade correlations exceeded 0.9999999999998.
- Held D1.11: delivery of the actual file was deferred 12 ticks. The player waited and started at frame 28800 with measured behindTicks 12 and offset 0. It resumed at 0.400 s inside a word, completed the required 21 ticks (16800 frames) to frame 64800, then faded to 68000. Word and fade correlations both exceeded 0.9999999999998. This is intentional completion, not a leak.
- Unmarked Sal D1.r03: immediate and delayed expired returns stopped at frame 48000. The direct difference was exactly zero; early stereo was below −124 dBFS.
- Only the two triplets were replayed, not the whole game's environmental mix. This tests actual decoded samples and a native offline render with injected permission failure, not an observed live policy failure, headset, speaker output or frequency in play.

The [suspended branch](../../src/sound/player.ts#L1221) exempts a marked stop even with no lag. The [active handler](../../src/sound/player.ts#L1045) requires positive lag for word completion. A narrow proposed change is to rely on the existing nonzero lag protection rather than exempt every marked row, retaining the active fall, key reuse, both expiry requirements, ownership and actual refusal checks. No such change was made here.
