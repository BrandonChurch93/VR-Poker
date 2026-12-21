# B15876 · Isolated shop devices through native stereo

Pass on start 1 only (7.816 s, estimate 45 s, hard kill 90 s). [Locked observer](https://github.com/BrandonChurch93/VR-Poker/tree/be4df31f0e03a2d42c3fe160403c7ddd580fd53f/tests/B15876) on [combined tip](https://github.com/BrandonChurch93/VR-Poker/tree/104552abb731e29e580512f67d25a6c6df0fbbf5). No prior dedicated five-device PCM starts found. No B15870/74 suite replay. Command: `timeout -s KILL 90s node tests/B15876/run.mjs`. [Numeric log](only.log) includes asset SHA256s, free bytes before every render (≥5 GiB), events, gains, PCM metrics, errors and timing. No media export or external fetch.

One local Chromium 159.0.8154.6 launch; six serial 4 s OfflineAudioContext renders at 48 kHz. Production loader, actual then matched then mirrored, first Opus then MP3 via withholding only the Opus probe. Same seed 1987, two purchases per kind, settled grips, spare listed first. Right camera at (0.37, 1, 0.47) m at tick 1201, left clippers at (−0.37, 1, 0.47) at 1201 and 1203. Seated head (0, 1.2, 0.9), no rotation. The shop step generates the five rows. Frozen copies preserve source kind, positions, take 0 (shot.1 and print.1), gain and rate 1. Controls replace only position from the independently scheduled grip or spare. Panner parameters checked against those points.

Each row gets its own createPlayer, HRTF, room, master, limiter node and stereo destination; only the worklet registration and context/listener are shared. The offline adapter opens the players without a device. Each receives just one row at tick + 1, native start and offset zero; distinct channel pairs record guarded, direct and room outputs. No shared sum, motor, beds or bleed. Confirmed one start, loaded buffer identity, rate and stock liveLevelOf gain (absolute error < 1e−6), limiter on. No late or missing starts.

Guarded first frame exceeding 1e−8 absolute, L/R, from each isolated start. Bias is 20 log10(R RMS / L RMS) over all 192000 frames; positive favors right. First threshold crossing need not favor the louder side.

| Sound | Opus first L/R | Actual → mirror dB | MP3 first L/R | Actual → mirror dB |
|---|---:|---:|---:|---:|
| camera.shot | 855/825 | +7.86 → −6.80 | 885/747 | +8.03 → −6.68 |
| camera.print | 752/731 | +3.92 → −6.66 | 740/724 | +3.91 → −6.69 |
| camera.charge | 597/554 | +14.24 → −13.96 | 597/554 | +14.24 → −13.93 |
| clip.on | 1129/1078 | −4.18 → +4.33 | 1128/1078 | −4.19 → +4.28 |
| clip.off | 4589/4610 | −8.04 → +9.01 | 4598/4607 | −8.04 → +9.03 |

Both ears on every tap exceeded 1e−6 peak and 1e−8 RMS. Actual versus matched maximum absolute error was zero throughout. Mirrored room returns also matched exactly, while every mirrored direct and guarded ear differed by >1e−6 RMS and both stereo biases reversed beyond the locked 0.1 dB margin. No thresholds changed.

This checks the selected takes and isolated paths, not alternate takes, concurrent bus dynamics, physical reach, live timing, listening or Quest. No product changes or paid calls.
