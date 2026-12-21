# B16891 — where the ceiling fan tick goes

No missing tick reproduced. This is an independent diagnostic, not a rerun or a correction to B16876. No production edits. The strict four-background comparison below remains RED.

At d744458e, tests/B16876/native.js connects channel 3 to p.room.feeds.effects, not the dry output. Its native.txt logs zero there on the seed 1987 F1.11 and F1.12 windows for both codecs. The only sound other than lines in those windows was fan.tick, started at 50688 and 66688 respectively. That harness used take zero at a fixed position without the game's event gain. The check.mjs:81 positive-effects assertion is not a test for this sound. Its original failure stands.

The beds group in sound/sounds.json includes the one-shot fan.tick; bed.fan_motor is a distinct loop. src/sound/system.ts stepFan emits one loose shot per turn. src/sound/log.ts sounding chooses the take and row gain including the -3 dB trim. src/sound/player.ts busOf and liveLevelOf use the bed classification (voice -19 LUFS less 24 dB, before row gain). The native source runs through gain and HRTF into beds, master, limiter, guard and stereo destination. Only non-beds branch into the room feeds.

## Reproduction

From d320ddce plus this folder with dependencies, Chromium and public audio installed: run `node tests/B16891/check.mjs`. In a sparse tree set B16891_PUBLIC to a detached public root with audio/manifest.json, both decode probes and both codecs of all fan.tick, bed.fan_motor, bed.room_tone, bed.neon, bed.street and money.push pieces. The tool builds only a local test bundle and serves on loopback. No other fixtures, proposed voices or source WAVs.

At seed 1987, stepRoom and createSoundSystem step a room 240 times with still inputs. Filter actual rows into paired playback worlds (not a full game or physical listening test); request one additional real money.push for a separate positive control. Use the stock loader with the manifest reduced to those IDs and one codec at a time. Replay tick-zero beds at frame 12288 and each completed turn at the next publication tick, on 128-frame boundaries in a native 48 kHz OfflineAudioContext. Publish only on those draws. Preserve actual positions, rates, takes and gains. Observe native start calls, stereo taps on beds, effects, master and the guarded destination plus effects and voice sends. No output normalization. The master fade has completed before the first tick.

## Measurements

Chromium 159.0.8154.6; native.txt holds the final raw rows and errors. Frames below are absolute; onset is first stereo magnitude above 1e-7, not perceptual latency. Peaks are linear full scale. Takes are zero-based.

| Event tick / take | Row gain / level dB | Start | Opus beds / destination onset | MP3 beds / destination onset | Opus / MP3 destination peak |
|---|---|---:|---|---|---|
|79 / 1|0.171480 / −17.1|76288|76577 / 77011|76576 / 77008|0.009246 / 0.008703|
|159 / 0|0.213023 / −16.1|140288|140571 / 141007|140569 / 141009|0.010916 / 0.010458|
|239 / 2|0.169588 / −15.3|204288|204573 / 205013|204576 / 205008|0.014207 / 0.013733|

Each start had zero offset, loop false. Isolated beds and master peaks matched; output before the first start plus 240 limiter frames and the last third-second of each interval were exactly zero. The blank graph was silent. With only the real motor underneath, subtracting motor-only left peaks matching isolated output to within 5.43e-7 maximum absolute waveform error, exactly zero before the first start plus limiter delay and in the tested gaps. Effects bus and send stayed zero for the fan and four-bed cases. Money.push drove the effects send to 0.107480 / 0.099891, output positive and beds zero.

## Open gate

The initial Opus check exited 1: four-bed on minus off crossed 1e-7 at 76514, 14 frames before the nominal limiter delay. The expanded command collected both codecs and still exited 1 with all original conditions retained. Four-bed differential timing and exact-zero gap/lead checks failed. Even four identical loops rendered twice WITHOUT fan.tick differed by up to 2.310e-7 / 2.152e-7 at the destination and 3.726e-9 on beds. On-minus-off early maxima were 2.259e-7 / 1.416e-7; the maximum waveform error against the isolated tick across the whole stereo output was 5.020e-7 / 5.100e-7. Independent native mixes here are not bit-repeatable; the specific cause of that numerical residue is unproven. Do not infer early fan playback from that subtraction or call this a clean comparison. The isolated source schedule, motor control and effects routing are separate observations.
