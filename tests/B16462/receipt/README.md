# B16462 · Paid answers

Measured at b05ea3a0a651027557329e3254484068d68bddc0 (lead/join-b16452), regression e766bb88219e5a8b9129a4e47366a90c1b43a3ea. Typecheck and five isolated Vitest files passed on the last start. No product change indicated.

## Measured

Each row ran one stock SHOP_GAGS schedule in a fresh live night.later at seed 1987, by hands, still input, autoplay off, captions on. Every purchase dispatched the card at 30, charged the house price at 31, passed the same bought.1 through order, held and delivery, dispatched the purchase at 841 and gave it to the game at 842. No refused press. Each answer matched its dispatched cause (including setOffTick), moment, id, speaker and kind.

Entries below show speaker, id, **talk tick / source draw / first caption tick**. D = Donnie, S = Sal, V = Vince. End is the observation boundary, not proof of playback through the end of the clip.

| Stock schedule | Paid dollars | Use dispatch | End | Answers |
|---|---:|---:|---:|---|
| use.tonic.grow.sal | 30 | 963 | 1920 | S G5.10 853/854/858; S G5.13 1295/1296/1340; V G5.r02 1710/1711/no caption; D G5.14 1801/1802/1807 |
| use.tonic.nothing.vince | 30 | 963 | 1800 | S G5.10 853/854/858; V G5.17 1295/1296/1305 |
| use.camera.shot.sal | 40 | 932 | 1740 | S G3.13 853/854/859; S G3.14 1268/1269/1280 |
| buy.boombox | 50 | none | 1680 | D G3.17 842/843/849; S G3.18 1184/1185/1186 |
| use.boombox.play | 50 | 932 | 2100 | D G3.17 842/843/849; D G3.19 1184/1185/1189; S G3.20 1398/1399/1447; V G3.21 1660/1661/1664 |

Sal went from bald to not bald. Vince's control left the complete hair state unchanged. The 13 spoken instances (11 distinct ids) had placed UI caption parts matching the normalized script, beginning on the rounded first manifest word; the separate Vince cue had no words or caption. Each of the 14 observed starts used its own loaded voice file, same draw as the choice, zero offset, positive source gain, connected destination and one HRTF panner at the speaking man's drawn mouth.

Stated rule: B369 in src/talk/engine.ts and tests/talk.ahead.test.ts drops the rest of an already-started buy exchange when the use answer overtakes it. Measured: Play dispatched inside G3.17 (842–1044); at 1184 the planner explicitly recorded G3.m17 overtaking G3.m16. G3.18 had no choice, caption, play row or source start there, but did have all four with buy alone. The original test's demand for both purchase lines in the overlap was incorrect, not a product failure.

## Runs and limits

December 21, 2026, America/Boise. Raw gzip logs are UTC; each includes commands. Three starts, no overruns. No installation, build, render, full night or stock edit.

- 07:24:38 setup/history (4m estimate, 8m hard): detached reference manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15 hashes and helper verified. Existing dependencies, unchanged lock. Setup command finished 07:24:40; coverage inspection before start 2.
- 07:25:44–07:26:19 (4m/8m): typecheck passed, three passed and one failed as detailed above. Original helper preserved as paid-start2.ts.gz; same entry files except buy.test.ts was not present.
- 07:26:41–07:27:21 (3m/6m): typecheck passed, five passed. Added explicit B369 controls and first-word tick checks. Before each typecheck and Vitest command, required 5 GiB plus 2 GiB projected; available at least 17,274,261,504 bytes.

With the verified absolute VRPOKER_REFERENCE_COPY and the same dependencies, commands were `npm run typecheck` and `npm test -- tests/B16462/ --no-file-parallelism --maxWorkers=1 --reporter=verbose`. SHA-256 of decompressed logs:

- 62setup.log: 049f91e161b174dc9f698231682b8a244655ecbaeb8f8658f564745580ed2c57
- 62paid.log: 3b2b7da339864c8a3a32b32f428031148272111771d967b0f206b1127e4e2c41
- 62final.log: 59e40cd63e8245fa9ffdf7c885467e84351ac9666a0e5f991731eb28f4ba2ea5

Unknown: audibility, device behavior, actual codec decode and rendered visibility. Stock tests/purchase-speech/cold.ts supplies the shipped manifest, timings and production loader/player with fake Opus transport, decoder, clock and AudioContext. This measures engine decisions, UI state and audio graph starts, not manual aim, browser rendering or wall-clock latency.
