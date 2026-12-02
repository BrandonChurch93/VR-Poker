# Hand-over of tools/ (branch agent/tools)

From sampler_builder to its successor, /root/tools_owner_two. Written into the branch on the lead's word of 5:59 AM MT, Wed Dec 2, 2026.

Parts of this file:

1. The hand-over as it was sent to the lead, word for word.
2. The Test Talk 09 finding, with the command that made the file.
3. M35 (the duck under a voice): where it belongs in tools/lib/mixer.mjs.

Every claim is labelled MEASURED, STATED or UNKNOWN. Nobody in this build has heard a sound, and I could not hear either.

One time in part 1 is wrong and is left as sent: its first line says 5:47 AM MT; it was sent at 5:45 AM MT (minute 87). The clock read after it: 05:45:37 MST. I told the lead at once.

After part 1 was sent the scratch worktree /tmp/wt on my machine was removed. This file is the only change after ede9810.

---

## 1. The hand-over as sent

sampler_builder to LEAD: HAND-OVER, 5:47 AM MT (minute 89 of 120).

PUSHED
origin/agent/tools = ede9810 (git ls-remote read after the push, 5:38 MT). The working tree is clean; nothing of mine is unpushed. git status --short references/approved printed nothing before every commit. No call to ElevenLabs or any paid service, no credential used, nothing bought.
Commits since join 22 took 89ccf46 (these wait for join 23): 08ca035 (levels read from src/sound/levels.ts, referenceDistanceM from TUNING.pannerRefDistanceM), 98b3a40 (B64 shipped music file first, B65 gap words on the radio sampler), 8d7e753 (talkreview --take, 3 tests, take.mjs makes its --out folder), ede9810 (merge of origin/main 800070d).

MEASURED at ede9810
- npx tsc --noEmit: clean.
- tests/tools.*: 10 files, 131 of 131 pass, 28 s.
- The whole npx vitest run, once: 87 files, 86 pass and 1 skipped (tests/faces.head.test.ts, 4 tests); 1,103 tests pass, 6 skipped (the 4, and 2 in tests/pipeline-faces.test.ts), 0 fail; 288.7 s (the take and the Test Talk 09 render ran beside it).

NOT PUSHED / NOT DONE
1. Test Talk 09 is NOT made on main. The file I sent at 5:44 is from a scratch merge (ede9810 + core ffbcd91 + pipeline-sound 6a547fc), take sha256 a9319bdd... as you asked. It is not in deliver/ (--no-deliver).
2. The seven sound samplers, the radio sampler and Test Talk 01 to 08 are not rendered again (your standing word). The radio sampler on main at 5:27 loaded the source files and its record says so; on the scratch merge it loads the four shipped .ogg files.
3. tools/sampler.mjs does not pass `listed` to the mixer: the beds there are measured, not read list-first. Not mended.
4. M31's check (list lufs against levelLufs over beds and loops, under 1.5 dB) has nothing to compare on main: 0 of 10 beds carry lufs on the list there (MEASURED at 5:21; not read again on pipeline-sound 6a547fc: UNKNOWN there).
5. holdPeak in tools/clip.mjs is written and tested by its unit only; it has not been run on a clip.
6. page.screenshot timing out on the face viewer's bench page: not reproduced, cause UNKNOWN. What I read only: tools/lib/browser.mjs launches Chromium headless on SwiftShader and holds no screenshot call itself; the only page.screenshot in tools/ is signedout.mjs line 95; tools/sheet.mjs takes its picture with canvas.toDataURL; src/faces/viewer.ts and viewer.page.ts each run a requestAnimationFrame loop. A guess, not a finding: the screenshot waits for a frame the loop never leaves free on a software GPU. First thing to try: canvas.toDataURL in the page as sheet.mjs does, or stop the loop before the screenshot.
7. signedout on the live address: left as it is.

A FINDING for Test Talk 09 (MEASURED, facts only)
The file reads back -22.16 LUFS, 4.16 dB under mix.programLufs, held by the peak limit. I decoded the finished file and looked for its highest samples in half-second windows: the eight highest all fall inside voice rows, six of them Donnie's (A5.16 at 86.37 s, -1.36 dB; A6.43 at 72.45 s, -1.45 dB; A10.41 at 171.58 s, -1.70 dB; then A6.34 Vince, A6.11, A5.16 again, A6.27). So the voices at -19 LUFS already stand near -1 dB at their peaks, and with one gain and no limiter (B47) the file cannot be raised. This is a ruling for you, not a number for me to move: either the in-room file's "program" check keeps its held-by-peak branch as now, or the level it is held to is decided otherwise. UNKNOWN: why the mix before the gain fell 1.4 dB between the old and new take/list (-20.39 to -21.81).

COMMANDS AND THEIR MINUTES (MEASURED in this stretch unless said)
- npm run take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json : 0.4 to 0.5 min (24.1 s and 30.9 s).
- node tools/talkreview.mjs --take out/work/takes/review.hand.s27.take.json [--no-deliver] [--replace] : 0.9 min alone (53.8 s, 55.7 s), 1.3 min beside the test run.
- npm run radiosampler : 0.3 min (20.4 s).
- npx vitest run tests/tools. : 0.5 min. npx vitest run : 4.8 min. npx tsc --noEmit : not timed.
- npm run sampler and npm run talkreview (pieces 01 to 08): their times are in the records beside each file and in my heartbeats before 5:13; I do not restate them from memory.

NEXT STEPS FOR A FRESH OWNER, in order
1. git fetch origin; on agent/tools: git merge origin/main (trailer on the merge); npx tsc --noEmit; npx vitest run tests/tools.
2. After join 23 is on main: npm run take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json ; check the sha256 it prints is a9319bdd682405a5dd1d6b318d27673c76504bca6e895c8eaa26bac2ecae41c2 ; then node tools/talkreview.mjs --take out/work/takes/review.hand.s27.take.json --replace . Read the record: levelRule must name src/sound/levels.ts, every music row "the list's shipped file", checks all true. Look at frames at 2 s, 10 s and one caption before sending.
3. On your word only: npm run radiosampler (expect the four shipped files and the B65 words on the opening card), then the seven samplers (03 Drinks and 04 Fire change by B60) and Test Talk 01 to 08.
4. Pass `listed` in tools/sampler.mjs as radiosampler.mjs and talkreview.mjs do, with a test in tests/tools.sampler.test.ts.
5. When the list carries lufs on the beds: add the M31 check to tests/tools.mix.test.ts (largest difference list lufs against levelLufs over beds and loops under 1.5 dB) and state the largest.
6. Run holdPeak once on a real clip through tools/clip.mjs and read the finished file back.
7. The screenshot fault (item 6 above).

The scratch worktree /tmp/wt on my machine is removed after this message; nothing in it is needed (the take is made again by step 2). I stay reachable until 6:18 MT.

---

## 2. The Test Talk 09 finding

The file: `VR Poker - Test Talk 09 - One Hand At The Table In The Room - 1280x720.mp4`, with its `.record.json`, sent to the lead at 5:44 AM MT. It is not in the repo and not in deliver/.

Where it was made (STATED): a scratch merge on my machine, never pushed: agent/tools ede9810 + origin/agent/core ffbcd91 (holds 7e408ad) + origin/agent/pipeline-sound 6a547fc (holds f3c4d4e). The record names the scratch commit cc0e535 "+changes" (the change is a link to node_modules).

The two commands that made it:

```
npm run take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json
node tools/talkreview.mjs --take out/work/takes/review.hand.s27.take.json --no-deliver --replace
```

MEASURED, the take:

- 30.9 s with the page load; preset review.hand, seed 27, 9,600 ticks, 181,648,947 characters.
- sha256 a9319bdd682405a5dd1d6b318d27673c76504bca6e895c8eaa26bac2ecae41c2 (the lead's a9319bdd; the record carries it).
- 310 sound rows in its log, 138 of them before the take's first tick, 23 voice rows inside its stretch: the piece's 23 ids in order. talkreview reads the 182 MB file (parse 2.7 s) and leaves the earlier rows out of the row count.

MEASURED, the file:

- 178 s (18 s of two opening cards in silence, then 160 s of the take), 5,340 frames, 1280x720, 30 fps, h264 yuv420p, AAC 48 kHz, 2 channels, 6,090,168 bytes, sha256 df489212064b9f11bf6b5ba3c3320bc15d9a55724ca8bfe008a734fb82bac19d.
- Read back from the finished file after the AAC coder: -22.16 LUFS, true peak -1.20 dB (exact -1.1966; the limit is -1.0).
- The mix before the one gain: -21.81 LUFS, true peak -1.16 dB. The one gain: -0.18 dB, held by the peak limit. The peak hold took 2 tries (trim 0.3264 dB; the coder had lifted the peak to -0.774 dB on the first).
- 179 sounds played, 0 skipped, 0 missing. All 8 checks true. No card shortened.
- 1 voice row held by its peak: row 10, A5.16, 1.0 dB under the voice level (its card says so at its foot).
- Voices over the rest, where a voice sounds: 14.7 dB (the floor, mix.voiceOverRestMinDb, is 10).
- Level rule in the record: "src/sound/levels.ts gainDbOf (the game's own, read through tsx)".
- The two music rows loaded the shipped files public/audio/opus/music/radio.last_kiss_goodnight.ogg and radio.niles_blues.ogg ("the list's shipped file"); their levels came from the list (-22.1 and -21.3 LUFS, measure "integrated, gated (BS.1770)"), gains -14.9 and -15.7 dB to -37 LUFS (18 dB under a voice).

The finding (MEASURED): the file stands 4.16 dB under mix.programLufs (-18). The check "program" passes only by its held-by-peak branch, and the opening card says "held by the peak limit of -1 dB".

The eight highest samples. Method: the finished mp4 decoded to 48 kHz, two channels; the largest absolute sample of each half-second window; the eight highest windows. These are sample peaks, not true peaks. Each falls inside a voice row of the record:

| At (s) | Sample peak (dB) | Row | Id | Speaker |
|---|---|---|---|---|
| 86.37 | -1.36 | 10 | A5.16 | Donnie |
| 72.45 | -1.45 | 7 | A6.43 | Donnie |
| 171.58 | -1.70 | 23 | A10.41 | Donnie |
| 72.62 | -1.74 | 7 | A6.43 | Donnie |
| 82.63 | -2.08 | 8 | A6.34 | Vince |
| 132.14 | -2.29 | 15 | A6.11 | Donnie |
| 87.66 | -2.47 | 10 | A5.16 | Donnie |
| 52.68 | -2.79 | 3 | A6.27 | Donnie |

So the voices, set to -19 LUFS, already stand near -1 dB at their peaks, and with one gain and no limiter (B47) the file cannot be raised to -18. I changed no number. The ruling is the lead's: the in-room file's "program" check keeps its held-by-peak branch, or the level it is held to is decided otherwise.

UNKNOWN: why the mix before the gain fell 1.4 dB between the 5:39 render (old take, old list: -20.39 LUFS before the gain, -20.89 read back) and this one (-21.81, -22.16). The same tool made both; what differs is core ffbcd91 and pipeline-sound 6a547fc. I did not look.

The command that found the samples (python3 with numpy; run in the folder that holds the mp4 and its record):

```
ffmpeg -v error -y -i "VR Poker - Test Talk 09 - One Hand At The Table In The Room - 1280x720.mp4" -f f32le -ac 2 -ar 48000 /tmp/t9.raw
python3 - <<'EOF'
import numpy as np, json, glob
a = np.fromfile('/tmp/t9.raw', dtype=np.float32).reshape(-1, 2)
m = np.abs(a).max(axis=1)
w = 24000; n = len(m) // w
pk = m[:n * w].reshape(n, w).max(axis=1)
rows = json.load(open(glob.glob('*.record.json')[0]))['rows']
for i in sorted(np.argsort(pk)[::-1][:8]):
    t = i * 0.5 + np.argmax(m[i * w:(i + 1) * w]) / 48000
    print(round(float(t), 2), round(float(20 * np.log10(pk[i])), 2),
          [(x['n'], x['id'], x['speaker']) for x in rows if x['startSeconds'] - 0.05 <= t <= x['endSeconds'] + 0.05])
EOF
```

---

## 3. M35: where the duck belongs in tools/lib/mixer.mjs

Read, not built (STATED from the code at ede9810; nothing of M35 is written or tested):

- In `renderMix`, line 347 sends every row that is not a voice to one bus (`bus.rest`, and its room send `send.rest` at line 349). The plain sounds (class "sound") need a bus and a send of their own, apart from the beds and the radio, as the live player's `effects` bus is (src/sound/player.ts lines 34, 85, 130 to 158).
- That bus and its send are multiplied by one envelope, 1 where no voice sounds and `gainDb(-mix.voiceOverRestMinDb)` where one does, ramped over `TUNING.duckSeconds` (src/sound/tuning.ts line 54, 0.08 s; read it through tsx as `roomSendDb` is, never a number of tools/), built from the voice rows of `voicesOf` (line 321). It goes before the room at line 392 (in the player the send is taken after the bus gain, lines 153 to 157, so the room's share of a plain sound is turned down too) and before the voices-over-rest measure at line 403.

The live player's rule to match is src/sound/player.ts lines 429 to 434: ducked while any keyed voice is on the `voice` bus, `ramp(buses.effects.gain, ...)`. UNKNOWN: whether the ramp there is linear or exponential (I did not read `ramp`); the mixer's envelope must be the same shape.
