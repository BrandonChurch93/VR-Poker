# B16603 — paid quarter into the player's own glass

**Missing cue on the retained pre-fix build.** The table registered exactly one landing in glass.You. The glass and shop each counted that coin. No coins.single row was written, and the browser reported no new AudioBufferSource during release through the contact observation. The same visit produced two native source paths for cracking the roll. This is evidence of a missing request, not a listening test or a measurement of silence.

## One desktop visit

The [observer](observe.mjs) served the unmodified [aa9f200 build](https://github.com/BrandonChurch93/VR-Poker/commit/aa9f20014f2d2a0b3a55342026e4b7c5f229ff35) on localhost. Chromium 159.0.8154.6, 1280 × 720 viewport, rough 960 × 540, live mode with night.later seed 1987. Actual Sit click, browser pointer and keyboard events, no virtual purchases or injected poses. Stock step(0) before Sit and step(1) reads thereafter: not real-time play. Menu and reach adapted from tests/quarter-reuse.test.ts, without Shift for pickup. The target was the stock mouseAt projection of the player's glass centre plus 50 mm vertically. No simulated contacts, edits to game state, audio wrappers or meters.

See [raw.jsonl](raw.jsonl); event ticks are pre-step, sample and frame ticks completed. The observer exited 0 because the physical experiment completed, not because the audio requirement passed.

| Tick | Raw lines | Result |
|---:|---:|---|
| 652 | 158 | money_spent to house for quarters, one stack, $10. |
| 1602 | 273–295 | bought.1 struck the rail at [0.370149469, 0.752, 0.412650298], 1.304064 m/s. coins.break take 0 and coins.scatter take 1, gain/rate 1, both at that point. |
| 1975–2035 | 352–367 | Right hand alone held made.1. Pointer aimed at (834.973422, 574.203898) in viewport pixels. Mouse up at 2035. |
| 2069, 2072 | 368 | Grip cleared; made.1 landed on glass.You at [0.2251161, 0.825, 0.3249525], 0.651552263 m/s. No man hit or game action. Coin away with inGlass=glass.You. Glass at [0.238, 0.7825, 0.328], count 1. Shop made 9, gathered 0, inGlass 1. |
| 2073–2335 | 369–383 | No delayed coins.single. Still You/ante, player $190, pot $30, total $800. Later fan and glass cues are not coin cues. |

## Native comparison

Raw lines 3–42 show the 48 kHz context and output. Lines 274–295 show two source → gain → panner routes (69 → 70 → 71 and 72 → 73 → 74) to bus 11 → 4 → worklet 19 → 5 → WaveShaper 6 → destination 2, with sends to 17. Two new stereo buffers of 3 and 4 seconds and two HRTF positions match the shipped break and scatter and their rail location. A separate fan path uses bus 12. Node numbers are compact identifiers; source attribution is by coincident rows, durations and positions, not injected IDs.

Between mouse up and contact capture (367–371) there are no source creations, and the only two recorded state changes in that step group have empty sound arrays. The next new source, 81, feeds bus 12 after further stepping. CDP notification times are not audio-thread timestamps, and object enumeration can collect old nodes. The stock launcher mutes device output; no PCM, physical output, individual source start offset or codec comparison is claimed.

The [sound list](https://github.com/BrandonChurch93/VR-Poker/blob/aa9f20014f2d2a0b3a55342026e4b7c5f229ff35/sound/sounds.json#L1890-L1899) explicitly includes landing in a glass. The [table](https://github.com/BrandonChurch93/VR-Poker/blob/aa9f20014f2d2a0b3a55342026e4b7c5f229ff35/src/scenes/table/peanut.ts#L284-L293) saves the rim point before sending the coin away. The [throw reader](https://github.com/BrandonChurch93/VR-Poker/blob/aa9f20014f2d2a0b3a55342026e4b7c5f229ff35/src/shop/hears.ts#L258-L263) requires a hit on a man; the [quarter action](https://github.com/BrandonChurch93/VR-Poker/blob/aa9f20014f2d2a0b3a55342026e4b7c5f229ff35/src/shop/items.ts#L403-L410) has no glass branch. The final away position is not the impact.

## Unaltered browser captures

All frames are 1280 × 720. The contact image shows the completed catch in the glass, not a coin still airborne. The event row, not the pixels, establishes exact contact.

| Frame | Tick | Bytes | SHA-256 |
|---|---:|---:|---|
| [loose.png](loose.png) | 1747 | 1024833 | df41c296ed0240fce09470730988ca217b0a6fd6d0425b6cdda98624e636c158 |
| [aim.png](aim.png) | 2035 | 1024831 | 1f444e648a6cd983cd23ac7a941c5bbaa298d4bf2a1e2acc9c3abadcdde0fc0e |
| [contact.png](contact.png) | 2073 | 1029243 | ed4b803b2e9c13f330e468a0cdbdb76226b2df97111071f2e06af0bdd0afa0f2 |

One launch, no replay, 08:26:24–08:28:00 MT on Dec 21. No build or install. Stamp clean, site SHA-256 6be5e591dc18d65ba26fe26abb139413ea5da8867b95fc2ab9beeb4ea7f3d760 unchanged, 3917 files. Absolute detached reference copy verified (16 files, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 plus 15 checks). Free 14831431680 bytes vs required 6442450944 including 1 GiB growth. Zero page errors, missing files or external HTTP requests. Observer SHA-256 36df6bcf23602bc8b7d3ebde11bfb47e08e22eda8585a0aaf269f96d5cc316d1; raw SHA-256 88a75662e25f794b0f5157d04fde1657320559e254cbbefcf79f93511ef35531.
