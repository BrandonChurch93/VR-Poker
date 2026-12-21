# B15712 · Game audio inventory and spending stop

Static review, Dec 20, 2026 MT. No generation, credential access, account check, listening, test start, game change, build, asset promotion or release. These are inventory counts, not runtime coverage or permission to buy.

## Immutable inputs

[Gameplay branch snapshot](https://github.com/BrandonChurch93/VR-Poker/tree/2a3208c0d6b17d74bcbdcc8a9be6df9ddb68f61b) and [AY](https://github.com/BrandonChurch93/VR-Poker/tree/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a) have identical blobs for these inputs. Runtime code differs; playback notes below refer to AY.

| Input | Git blob |
|---|---|
| [Script](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/script/lines.json) | 03b94527a9d439330998bc5d8968d482299c4f16 |
| [Effects](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/sound/sounds.json) | ab73fe24356eb888a3436214ee20874e24f9e650 |
| [Manifest](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/public/audio/manifest.json) | 48219cb8271a9cbd58860769acc8e16d03320886 |
| [Parts](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/parts/PARTS.json) | 54566e61340e4d53602a993d4de28f6f2056fea9 |
| [Ledger](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/audio/LEDGER.csv) | df6b06200d52472d181840dd50b4418dd5252f08 |

## Count once by ID, not take, play, file or scene

The join of script IDs to manifest items gives 635/657: 598/598 captioned lines (Sal 272, Vince 156, Donnie 170), 12/12 exchange cues, 1/1 other sound [D2.106](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/script/lines.json#L10331), and 24/46 F1 sounds. Zero caption-only lines. Of 598, [C6.21](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/kit/addenda/013-cuts-from-the-takes-and-the-wordless-laugh.md#L5) deliberately captions a laugh: 597 verbal files plus 38 with no words. All 635 timing records say passed; this does not certify listening or playback. [Cues have independent IDs](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/kit/11-TALK.md#L166-L186).

132/133 effects (13 loops, 119 other rows, 305 pieces) and [five credited music tracks](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/CREDITS.md#L5-L13) give 772/795 IDs total, 945 distinct pieces per codec. Opus and fallback MP3 are alternative encodes, not separate content. Decode probes excluded.

## Every stand-in, exactly once

[AY silent actions](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/src/sound/UNBUILT.md#L7-L48): Sal 8, Vince 4, Donnie 10. They are not missing captions. All use F1 prefix except tape.load.

- 13 unbought draft voice strings: Sal 07, 09, 10, 11, 12, 14; Donnie 36, 37, 38, 41, 42, 43, 46. [Draft only](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/pipeline/sound/scratch/look/mend/b4202/seventeen.mjs#L8-L21); [four syllables later added](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/config/showcase.json#L401-L430). No proof these drafts pass, meet the named sound, or are authorized. Tobacco on 12 is not the exhale.
- Sal 13: draft token pfftpfftpfft is not listed; the three cigar draws are not a purchased breath. Vince 21 and Donnie 39 lack an approved standalone phrase. [Holds and rule history](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/pipeline/sound/HANDOVER.md#L52-L56).
- Sal 15: [two hum cuts](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/audio/trials/b4285/README.md#L5-L11), 16 credits, two and zero notes, neither ships without Brandon's decision. No third. Donnie 40 [held behind 15](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/pipeline/sound/rest/first.json#L302-L313).
- Vince 17: four buys, 42 credits. Three stop-start failures; [fourth explicitly removed](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/audio/trials/b4697/README.md#L5-L9) despite mechanical pass. D2.r04 is a separate [once-only story cue](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/src/scenes/sal/puppet/system.ts#L131-L137), not a reusable substitute.
- Vince 28 and 30: [Foley proposals](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/pipeline/sound/proposals/sounds-vince-F1.28-F1.30.json#L5-L46), not approved effects or extra rows in the current inventory. Donnie 44: [six authorized action marks](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/src/sound/system.ts#L581-L588) already play table.fingertap. No duplicate purchase, no change to the separate voice stand-in.
- tape.load: [reseat event exists](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/src/shop/items.ts#L451-L477). Both 33-credit sources failed, gaps 1.19 and 1.75 s; [no internal splice](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/kit/addenda/008-no-cost-roads-before-a-remake.md#L26-L48), no third buy or substitute button sound.

## Arithmetic, not an order

[Authorization is closed](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/config/showcase.json#L304-L328). 842 ledger rows, running totals reconcile. 501 eleven_v4 rows (500 charged) cost 16,909; 341 eleven_text_to_sound_v3 rows cost 8,498. Spent 25,407 against 25,000, already 407 over. Historical 26,400 is not permission. No account balance inferred.

Observed charges match rounding per call at 0.44 per character and 11 per second. For comparison the [planner](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/pipeline/sound/lib/plan.mjs#L112-L132) rounds up per call at [measured rates](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/pipeline/sound/lib/ledger.mjs#L110-L121) of 16,909/38,457 and 8,470/766.5. No live pricing checked.

| Scope | Historical rounded | Planned ceiling |
|---|---:|---:|
| Missing dialogue | 0 | 0 |
| 13 draft nonverbals above, 181 characters | 79 | 87 |
| Proposed 28 and 30, one each at 2 and 3 seconds | 55 | 57 |
| Same two proposals at their two takes each, instead of the preceding row | 110 | 114 |
| tape.load, hypothetical one 3-second take, closed | 33 | 34 |

No supported complete quote. The [old generic estimate](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/pipeline/sound/reports/no-asset-rows.md#L5-L33) of 332 planned for 22 combined nonverbals priced every ID as a standalone bracket plus filler. [B4173](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/pipeline/sound/rest/first.json#L326-L378) prohibits that route. No extra takes, retries, or hold releases are assumed.

## Tripwires

The [three-start work limit](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/AGENTS.md#L105) includes history; it does not authorize paid retries. [Failed check versus failed call](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/kit/12-SOUND.md#L42-L65): one remake after allowed free paths, one retry at most after an error or timeout, neither available under the closed budget. Preserve prior exclusions, actor identities, timing, counts and [rights](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/AGENTS.md#L198-L201). Existing comparison files are for human review, not playback assets. No approved unused exact replacement was found. [The original unbuilt inventory assertions](https://github.com/BrandonChurch93/VR-Poker/blob/c3ed0c5b0e539faa63c50837d9c5687d6b2f0c4a/tests/sound.unbuilt.test.ts#L29-L45) remain untouched.
