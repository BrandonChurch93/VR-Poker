# B16025 · R · Preview 01 capture pair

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

Both decompressed streams matched the original bytes by cmp and SHA-256. The record contains machine and tool provenance, the script-driven route, and measurements; the take holds game state and event data. No raw JSON, frame, audio file, dependency cache or render packet is checked in here.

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
