# VR Poker · Private audio receipt

The private build includes the full spoken script, but **23 audio entries still lack a dedicated recording**. This receipt covers the [file inventory](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/public/audio/manifest.json#L43446) and [what the game does without those recordings](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/sound/UNBUILT.md#L7-L39). It is not a listening session, headset check or public release.

## What to expect at the table

Each [Opus or MP3 set](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/audio/records/PHASE5-GATE.md#L7-L12) has **945 files**. The two formats offer the same material, not twice the performances.

| Material | Files per set | What the player should hear |
|---|---:|---|
| [Voices](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/public/audio/manifest.json#L63920) | 635 | 598 spoken lines, 25 wordless reactions and 12 cues. Speech [comes from the speaker’s mouth](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/sound/system.ts#L204-L220) and can be interrupted. |
| [Effects](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/audio/records/PHASE5-GATE.md#L39-L49) | 305 | 300 source takes cover 132 sound types. Expect [cards and glass at the table, the fan overhead and the street beyond the wall](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/kit/12-SOUND.md#L93-L95). |
| [Music](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/audio/records/MUSIC.md#L7-L18) | 5 | Four radio tracks and Donnie’s cassette, “Two Finger Johnny.” The [radio falls silent while the tape plays](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/sound/system.ts#L141-L153). |

## What needs a listener

The [recorded checks](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/audio/records/PHASE5-GATE.md#L39-L52) cover 1,880 voice and effect files across both formats, all 13 loop joins and timing for 635 voices. They establish that files decode and meet the recorded measurements, not that the mix sounds natural. The blind-description index covers 207 of 300 source takes and the transcription index covers 634 of 635 voices. An omitted entry need not mean nobody checked it.

1. Start with [both tipping-glass sounds, the thrown liquid and the beer cap](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/audio/records/PHASE5-GATE.md#L83-L95). Can you tell what happened without looking? Check speech against the room tone, especially the 57 quieter voice clips. The 424 listening flags are not 424 failures.
2. Listen for Sal’s “Want to see?” in [A11.01](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/public/audio/manifest.json#L40240-L40247). Both models transcribed the opening as “Wanna see? Haha!” despite the missing index entry. In [G4.24](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/public/audio/manifest.json#L40066-L40074), both wrote “What” rather than “W-w-what.” Both clips were retained for review, not cleared by ear.

## What is missing

The [recording queue](https://github.com/BrandonChurch93/VR-Poker/blob/5533471b7f706cc6604c90f23486e1ffbaa88b34/out/B15727/QUEUE.md#L5-L37) separates the 23 entries into five groups. These are not 23 purchases.

- **13 voice drafts** describe reactions such as a cough or gasp. They are not approved takes.
- **6 voices on hold** include [Sal’s two failed hum attempts and Vince’s withdrawn pitched breath](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/audio/records/MISSING-TAKES.md#L22-L24). Donnie’s hum depends on Sal’s. Sal’s quick puffs, Vince’s inhale and Donnie’s off-key whistle also remain on hold.
- **2 proposed effects** are [Vince’s toothpick click and sip with a swallow](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/sound/UNBUILT.md#L28-L29).
- **1 action already covered:** [Donnie’s drumming](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/sound/system.ts#L582-L587) uses one recorded tap at each of six knocks, not a voice.
- **1 failed effect:** both [cassette-loading attempts](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/sound/UNBUILT.md#L48) had gaps. The cassette music itself is available.

Sal’s [cigar draws](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/sound/system.ts#L662-L667) supply the tobacco sound, not his breath. Separately, the [beer cap and rocket launch](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/audio/records/MISSING-TAKES.md#L38-L41) each have one usable version, not two.

## Spending decision

**Paid recording is closed.** The [842 ledger entries](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/audio/LEDGER.csv) cover 501 [ElevenLabs V4](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/config/showcase.json#L304-L314) voice calls (16,909 credits) and 341 effects calls (8,498). That is [25,407 against 25,000 authorized](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/sound/UNBUILT.md#L50-L54), 407 over. The older 26,400 figure is not an allowance. The [4,162 spent on unused takes](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/audio/records/PHASE5-GATE.md#L74-L77) is already included. No new credits were spent for this receipt.

First record what actually needs changing and confirm which action should play each sound. Only Brandon can [authorize a higher ceiling](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/kit/12-SOUND.md#L53-L58). Even then, price the selected takes against the existing total and resolve [failed retries and holds](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/kit/12-SOUND.md#L43-L45) individually. A higher ceiling does not order a recording.
