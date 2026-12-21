# B16432 · Leaving on a suspended audio clock

The former seat could leave an already-started watch tick connected for another 50 ms of audio time. The problem was a retained route, not a second button press or a second start. An unfinished release of the table duck could also carry over. This is graph evidence, not a claim of audible duration, a real headset visit, or a new night played.

The page leaves sound on session exit and presses Sit before awaiting the stage or choosing a fresh world (src/main.ts, leaveSound and page.sitDown). A lost session can resume the same log; only a finished game starts another night (src/capture/remember.ts). A graphics hold can suspend the context in either seat (src/sound/visibility.ts). While suspended the audio clock cannot spend the old fade before the next press. No ordinary watch tap is asserted to occur during a farewell.

Only player.standUp changed. If already suspended, close the master now and use the existing immediate silence path to stop and disconnect old sources and their private nodes. Also run the existing table release reset even if the flag went false when the release started. The effects bus and its room feed are both multipliers with normal target 1 (player.ts, turnTable); the configured room level, source trims, music buses and reopen level are not replaced. Running departure still uses the configured fade. No change to watch emission, row identity, bookmarks, hidden-only pauses, retries, or the audible mix policy.

## Evidence

Base cece056a0cf90915b5db718778a6035ee3182cf6. Test-only 356d849f5dbd2a1a6678982340d24530f66bee50 (red against the base before committing the identical test). Product 0cc2ed01558f7e963ec7fcccf10476a45738c761, player blob 90ffadf21198b88f8e06266e06bbc655411bc37f → ff47802aa7af810667b727e26364b764691f2941. Unchanged [regression](frozen-seat.test.ts) blob af76f2a9399e5bc6dc5a00364c0c54d008609081 uses createSound, stepWatch, modeled site, clock and audio graph. No mixer or browser. Fixture watch duration 400 ms, longer than shipped 51–85 ms; the 10 ms pre-pause interval falls within all three shipped lengths.

| Case | Before | After |
|---|---|---|
| Watch at 1.010 s | connected, stop 1.060 | disconnected, stop 1.010; independent new watch plays once |
| Already fading line at 1.210 | connected, stop moved to 1.260 | disconnected, stop 1.210 |
| Dry and wet effects automation | both pending until 1.280 | old automation cancelled, both released at 1.210; radio gains untouched |
| Radio gap and future hiss at 1.200 | gap connected to 1.250; hiss already stopped before start but connected | both disconnected and stopped at 1.200 |
| Pause only, then running departure | one start, source kept, 50 ms exit fade | unchanged |

Dec 21, 2026 MST. Setup/history 06:35:47–06:36:44 (5/10 min estimate/cap; 16792522752 bytes free, 512 MiB allowance), 15/15 detached checks. [RED](red.log.gz) 06:36:48–54 (6/12 min; 16724418560 bytes, 1 GiB allowance) exit 1, three failures and one control pass. [GREEN](green.log.gz) 06:37:15–30 (9/18 min; 16724267008 bytes at test and again at typecheck, 2 GiB allowance) exit 0, four passes plus full npm run typecheck. Both used node_modules/.bin/vitest run tests/B16432/frozen-seat.test.ts --reporter=verbose. Raw uncompressed log SHA-256 red e7907f134d243f1dc3c96cd651b31f3582b9cc23570f125fc31ff3a71bf779b0, green dc30861ec9323b48e96b02aeeef3e1546a54949720b445a14c09df9f3605fd57.
