# B16025 · R · Preview 01 capture pair

[Listen to the full hand — lossless stereo WAV, 2:47](VR-Poker-R-One-Whole-Hand-167s.wav). This is the unedited offline mix of the recorded game events, not live browser audio or a video. The loudest voice peak holds the program below the −18 LUFS target: −18.80 LUFS, −1.01 dBTP. No gain adjustment or transcoding was applied to the stock WAV for delivery.

Music: [“In Your Arms”](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500042) (ISRC USUAN1500042) and [“Nile's Blues”](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100610) (ISRC USUAN1100610) by Kevin MacLeod ([incompetech.com](https://incompetech.com/)). Licensed under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Excerpted, level-adjusted, radio-filtered, spatialized and mixed in game. See [R credits](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/CREDITS.md#L7-L13).

The [documented take command](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/FILMING.md#L45-L57) passed once on clean detached commit `3aac0ae8f17139aab6d6deba5c8840052cbc8451`, tree `d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2`. This is a new scripted gameplay capture, not the older OP5 movie, an interactive visitor session, a rendered preview, a phone or listening check, or Review Stop 3 approval.

## Recover the originals without starting another game

The proof branch adds only evidence. Use a clean checkout of the exact parent R for downstream work, not the proof commit. Keep the proof in a separate location, set PROOF to its absolute tests/B16025 directory, and extract only to fresh ignored output. Preserve the sibling filename and 12-digit Git abbreviation. Neither reserialize the JSON nor use the older OP5 sibling.

```bash
set -eu
export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.abbrev GIT_CONFIG_VALUE_0=12
test "$(git rev-parse HEAD)" = 3aac0ae8f17139aab6d6deba5c8840052cbc8451
test "$(git rev-parse HEAD^{tree})" = d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2
test -z "$(git status --porcelain --untracked-files=all)"
T=out/work/takes/preview01.wholehand.take.json
mkdir -p out/work/takes
test ! -e "$T" && test ! -e "$T.record.json" || exit 1
set -C
gzip -dc "${PROOF:?}/preview01.wholehand.take.json.gz" > "$T"
gzip -dc "$PROOF/preview01.wholehand.take.json.record.json.gz" > "$T.record.json"
printf '%s  %s\n' e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80 "$T" \
  90b776e85bcb094ea737c2a465b7854ea98e348a91b01cc33ef1c2d83901f55e "$T.record.json" | sha256sum -c -
```

| Original | Bytes | gzip -n -6 bytes | SHA-256 of compressed file |
|---|---:|---:|---|
| Take | 211880616 | 26204993 | `0c175fbdb663613564a2b8ded3843fbcc39c88f8735015ec1b5b4480b8cf47d5` |
| Sibling record | 14381 | 3231 | `19e7a353a622e95db3969b7a637e6f8b4286e6a36248f83ce27405139e4000ad` |

Both decompressed streams matched the original bytes by cmp and SHA-256. The record contains machine and tool provenance, the script-driven route, and measurements; the take holds game state and event data. The listening WAV is included separately. No raw JSON, frame, dependency cache or render packet is checked in here.

## Measured on December 21, 2026

The unchanged invocation was `node tools/phase7take.mjs --call-through --ranks --seed 1987 --out "$T"` with the Git settings above and VRPOKER_AGENT=program_level_engineer. Start 02:06:20.645 MT, finish 02:07:23.315 MT. Node 20.20.2, four CPUs, 7.8 GiB reported RAM, npm 10.8.2, same package and lock as the installed dependencies. Sparse R included the list, both shipped audio sets, sound book, script, configuration and imported JSON. No approved picture directory, new generation, API spending, GPU or frames.

| Stage | Estimated / group limit (s) | Elapsed (s) | Free bytes before | Exit |
|---|---:|---:|---:|---:|
| A detached setup | 120 / 240 | 8.673 | ≥ 5 GiB (17 GiB displayed) | 0 |
| B single capture with sound | 180 / 360 | 62.664 | 16882659328 | 0 |
| C read-only pair check | 20 / 40 | 2.705 | 16658825216 | 0 |
| Lossless packaging | 30 / 60 | 4.118 | 16658825216 | 0 |

Group timeout used KILL at twice estimate; capture supervisor and Node observed together in PGID 17099. The builder reported 58.85 s internally and 1367 MB RSS at measurement, not peak RSS. The clean checkout, tree, record.commit `3aac0ae8f171`, tool/config/look hashes, take SHA, clock and soundCount were checked against the actual bytes.

The rankings opening was present, captions enabled. Lighter, peanut and extinguisher blast were recorded at ticks 1372, 1864 and 3185. Player ante/check/swap/call/show were at 3789/4859/5931/7268/8115. Hand ended at 9640, next ante pending. No autoplay ticks, injected presses, refused or skipped player inputs, reported stand-ins or builder faults.

All eight state slices begin at zero, strictly increase and end within the take. Entries / last tick: game 195/10015, things 3352/10020, hands 7857/9768, men 2082/10018, room 10021/10020, talk 121/9954, UI 860/9954, shop 23/7268. The separate soundCount has 411 entries through 10014 and ends at 466 event rows, not necessarily 466 plays.

The capture spans 10020 ticks at 60 Hz: 167 s, equivalent to 5010 frames at 30 fps and 8016000 sample frames at 48 kHz. These are expected export counts, not decoded measurements. All 44 started cues match file timing. No end cuts or integer cutTick in saved speaking/coming slices. The builder waited 228 ticks. A1.06 ends at 9954, leaving 66 ticks for the declared 35-tick tail. This check covers the [builder's speech and bought-item scope](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tools/phase7take.mjs#L812-L836), not all non-voice event tails.

The [in-process shipped mix](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tools/phase7take.mjs#L862-L872) measured −18.80 LUFS over the full take, 116 unique keys used, 116 shipped, zero missing. This is outside −18 ± 0.5 before considering the peak exception. The capture record alone does not state true peak, peak hold, per-line margins, or mixer play/skip counts. No claim of a finished AAC result.

## D · Full offline program verification on those bytes

One `node tools/mix.mjs --take "$T" --shipped` on clean R with the same environment, 02:07:56.779 to 02:08:27.637 MT. Estimate 60 s, group KILL cap 120 s, 16629444608 bytes free, PGID 18687, exit 0 in 30.854 s. No new capture. [Raw output](mix.log) and [complete stock mix record](preview01.wholehand.mix.wav.record.json.gz) are retained. The record includes all used input hashes, play rows, levels, and checks. Compression and comparison took 0.104 s under a 60 s cap, 16577110016 bytes free.

| Artifact | SHA-256 |
|---|---|
| Raw mix log | `65284037824dbcf8de81314a3a87c2a66c8ac10b1b7fea5a13680d9a131a8149` |
| R public/audio/manifest.json | `60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a` |
| Mix record, 208295 B original | `02b8f41da572f5f2ebb47312ff91ab238e856c798f90329cf9782a387b37abe1` |
| Mix record, 21545 B gzip | `9e7fd8c23a9d5fe33848067b7cb76ef79edc46c92ce2232cb081bdf5e1c937d2` |
| Review WAV, 32064044 B | `9baf894ee670bf7f201a804976269855b69c7e49400f9265c318bb0e04f80fb5` |

The stereo PCM16 output has 8016000 frames per channel at 48000 Hz. All five [stock checks](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tools/mix.mjs#L547-L552) passed, including songs after band filtering. The mixer reports −18.80 LUFS, heldByPeak=true, −1.01 dBTP, program gain −1.21 dB. This passes by the [single-gain peak rule](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tools/lib/mixer.mjs#L876-L889), not by being within half a LU. No separate decoding of the WAV or AAC is claimed. The largest absolute sample, not necessarily the true-peak instant, is right at 28.7856 s, D4.05 active.

346 plays from 466 event rows; 0 skipped, 0 notes, all 116 unique inputs shipped. Aggregate speech +13.74 dB; 44/44 whole lines reach +10 dB, G4.21 lowest +11.14 dB. Three extra null measurements, E1.11–13, ended before the capture began. The 44 numeric ID rows match the 44 call-through cues in order. Each cue observation is one tick after the event timestamp: [systems run before the tick increments](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/src/core/engine.ts#L80-L85), [the builder writes after stepping](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tools/phase7take.mjs#L492-L502), and [audio uses the actual event tick](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tools/mix.mjs#L321-L327). No retiming. The final measured line A1.06 ends at 165.880 s, 1.120 s before the boundary.

### Endpoint caveat

The final changes in soundCount are not dialogue cuts. The following non-loop plays, all rate 1 with no offset, start late enough that their recorded lengths exceed the time left. The mixer [clips at take length](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tools/lib/mixer.mjs#L660-L673) and applies a [10 ms end fade](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tools/lib/mixer.mjs#L870-L875).

| Source | Shipped piece | Start tick | Mixed / source seconds |
|---|---|---:|---:|
| Vince | money.push.1 | 9983 | 0.6167 / 0.81 |
| Fan | fan.tick.3 | 10001 | 0.3167 / 0.63 |
| Sal | money.push.2 | 10013 | 0.1167 / 0.84 |

These are file-extent findings, not proof of audible harm, a skipped play, or a failure of the speech-tail check. Do not change timing or append media to this fixture.

### Shipped files and music

All 116 keys resolved to public/audio/opus. To display each exact file and SHA-256 from the retained mix record without running the mixer:

```bash
gzip -dc preview01.wholehand.mix.wav.record.json.gz | jq -r '.used | to_entries[] | [.key,.value.file,.value.sha256] | @tsv'
```

The credited radio files are `public/audio/opus/music/radio.in_your_arms.ogg` and `public/audio/opus/music/radio.niles_blues.ogg`. Their exact hashes are in the mix record.
