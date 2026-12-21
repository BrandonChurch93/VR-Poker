# B16289 — one complete recorded hand, shipped stereo mix

Pin: `lead/join-b16287` at `a5cafe3f5b4ae578cb8ac774efe3182dc63be3f2`, tree `8ff94b7304a1f567dd63456a6a474b8ec25b9c32`. No retained production take with a verified matching engine was found. The stock scripted hand ran once with its own wrists, head, chronology and audio rows. No added movements, retiming, replacement files or paid calls. Setup, capture and mix with verification used all three starts. This is a receipt, not a request to repeat them.

```sh
node tools/phase7take.mjs --call-through --ranks --seed 1987 --out out/work/takes/b16289.wholehand.take.json
node tools/mix.mjs --take out/work/takes/b16289.wholehand.take.json --shipped
```

## Private originals

SHA-256 of the complete, unmodified files. The records are not included. The capture record and mix record both identify the same take hash; the WAV hash matches the mix record.

| File | SHA-256 |
| --- | --- |
| World take (211,880,586 bytes) | `701e14a49973b2a4d8aabe7242d1cd085dfdd06311e0598a2f714f277f9b98f7` |
| Capture record | `fdb94da40cf276aaf84a48e5bab0c813af3c716e7f08b688f49ee78115a256bc` |
| WAV (32,064,044 bytes) | `8aedb1317c2bb9e9cb2ef5a89fb8ad249fcfb988f5dee11b20ad4eaa962316b0` |
| Mix record | `d468dca6eedc10dfb733c8e225b1c89226220a703d466169044dbf9f6aa2d398` |

## Evidence

The take starts at world tick 2078 and covers 10,020 local ticks at 60 Hz. The WAV contains 8,016,000 stereo PCM16 frames at 48 kHz (167 s). Room and speech ducking were on. The listener used recorded head positions and valid head orientations, with the stock forward fallback. Across 7,857 hand slices there were 1,784 distinct head positions and 2,818 distinct quaternion tuples.

Positions below come from walking the stock source tracker over local playback ticks, stopping before the stop tick or at the played duration rounded to ticks. Excursion is maximum distance from the initial position, not path length or perceived motion.

| Source | Play tick / seconds | Played duration incl. fade | Distinct positions / excursion | Overlapping line intervals |
| --- | --- | --- | --- | --- |
| lighter.flame | 1370 / 22.833 | 1.3833 s, stop 1450 | 1 / stationary | E2.01, C9.01 |
| shop.slide | 2802 / 46.700 | 1.18 s | 70 / 0.5785 m | G1.01, A1.11 |
| ext.blast, thing:bought.1 | 3183 / 53.050 | 1.30 s, stop 3258 | 40 / 0.00579 m | G4.21 |

The clearest motion to review is the slide, not the small extinguisher movement. The blast exercises the bought-item loop, not a transfer or pour. The radio changes at tick 2924 (48.733 s).

- 466 events, 346 plays, 116 shipped source keys, no missing files, skips or omission notes. All five mixer checks passed.
- All 44 call-through cues matched mix IDs and ticks (cue tick = play tick + 1): 43 line cues and F1.03 tagged sound. No talk cuts found. A1.06 ends at 165.88 s. E1.11–13 are entirely before time zero, not dropped lines.
- The second radio track and three effect tails extend past the fixed boundary: money.push at 9983 and 10013, fan.tick at 10001. The mix was not extended.
- PCM extrema −29170 and +27437; no full-scale samples. True peak −1.01 dBTP. Peak limiting held the program below the −18 LUFS target: −19.23 LUFS with −1.62 dB program gain.
- Speech over the rest: +13.82 dB aggregate, all 44 whole lines ≥10 dB, minimum G4.22 +11.48 dB. Only 82.53% of 1,036 overlapping 400 ms windows wholly inside lines cleared 10 dB. These measurements do not establish intelligibility or browser, headset, solo QA or whole-night behavior.

## Comparison and credits

The [R record](https://github.com/BrandonChurch93/VR-Poker/blob/6bf574cfae0da3ddb22a7b3e688c02a2b69689e6/tests/B16025/preview01.wholehand.mix.wav.record.json.gz) has uncompressed SHA-256 `02b8f41da572f5f2ebb47312ff91ab238e856c798f90329cf9782a387b37abe1`. All 346 ordered plays match on tick, ID, kind, take and reported duration. Of 116 source keys, only the ext.blast file hash changed (now `21a7d065645128fa3408309804e61e265d0f07ab24095318436dde7d088e4441`). R measured −18.80 LUFS, −1.01 dBTP, +13.74 dB aggregate, minimum G4.21 +11.14 dB. Different engine revisions, a fresh capture and that changed file preclude attributing the differences to the mixer alone. No listening verdict.

[In Your Arms](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500042) and [Nile's Blues](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100610) by Kevin MacLeod (incompetech.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Excerpted, levelled, radio-filtered, spatialized and mixed in game. Both listed band loudnesses plus gain resolve to −37 LUFS (300–3400 Hz); this is not a separate measurement at the listener.
