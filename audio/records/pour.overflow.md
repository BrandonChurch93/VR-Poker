# pour.overflow

- Row: `sound/sounds.json`, `pour.overflow` (group drinks, order 2, kind one, 4 s, takes 1, keep 1)
- Source: the glass and the felt. When: the glass runs over
- Sounds like (the spec, not edited in the build): whiskey spilling over the rim and pattering onto felt, then dripping
- Must not: a waterfall, a bucket

## Take 1 (Dec 2, 2026, 1:27:05 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Whiskey overflowing the rim of a tumbler and pattering onto a felt table, then a few drips. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 44, charged 44 by the API's character-cost header; running total 3040 of 25000. The account read 97495 before and 97495 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:27:00 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/pour.overflow.take1.wav` (768044 bytes, sha256 c31b69691265f6f3); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.63 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -19.5 dB; true peak -19.5 dB; loudness -41.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -20.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.010 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `pour.overflow.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Winding a clock." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Winding a watch" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A ratcheting mechanism turning." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: whiskey spilling over the rim and pattering onto felt, then dripping. It must not be: a waterfall, a bucket.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:30:51 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `pour.overflow`: take 1, the whole take (4.000 s; its sound runs 0.04 to 3.95 s); not turned down or up (true peak -19.5 dB); `public/audio/opus/sfx/pour.overflow.ogg` (82556 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/pour.overflow.mp3` (97364 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `pour.overflow`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/pour.overflow.piece1.wav` (768044 bytes, sha256 c31b69691265f6f3); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
