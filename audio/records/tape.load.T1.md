# M50 — tape.load.T1, first part only

Dec 21, 2026, 12:03:11 PM MT

Journal 1e8212741e28da6f96cab4059e14e834d019f9df

Binding 2fb8165561b27ba9a12fcdae796b3898c0f19150bc5f500988ab752b96e6a55f

POST /v1/sound-generation; eleven_text_to_sound_v3; pcm_48000; duration_seconds 1; prompt_influence 0.6; loop false

The cassette door of a 1980s portable tape player popping open, one soft plastic clack. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices.

Row 857; planned 12; charged 11; total 25504 of 26400; lower guard 25999

Account remaining: 52000 before and 52000 immediately after. The debit is the successful response's character-cost header, not a balance estimate. HTTP 200. The model is recorded as sent: no independent model or request identifier in the retained response headers, and no exact-text match in the first ten history entries checked.

Parent 791a8667ad2ce305a578398fbc0aa484d3685e02; ledger before 546caf6ff7a64ff25f58bdea74b1715cc533438fc15ec0ebcceb09d5060f3d26; plan persisted before submission 47ed7453a470a92cafc74ad5ccfd40dbb30b774c290b9d410bc3a9a014cb0f9d; ledger after a1ed3acae82be763bc9fff1ff31950dd99a2d6ac820c953eb98c363f439177ab.

Claim refs/heads/agent/claim-m50-t1-first and exclusive local claim verified before submission. Consumed marker SHA256 8f983721b40bba8c579d6292b8de740ef93a3082c796862938eb6f25efbae171. One submission, zero retries. No authority for another part.

{"date":"Mon, 21 Dec 2026 19:03:11 GMT","character-cost":"11","content-type":"audio/pcm","content-length":"192000"}

audio/sfx/source/tape.load.T1.take1.wav SHA256 698b9206544d8ff70f8a7312830999a2f5edb450a582e168bc4e48685ad3bf19

Raw PCM SHA256 ce25c2da5fa0043c128ccb5537a8137a6ee17a2be430f75428efa92c7ba2dd36

{"channels":2,"seconds":1,"level":{"lufs":-30,"truePeak":-8.8}}

Stereo inferred from returned bytes at the requested one second: 48000 frames at 48 kHz, signed PCM16. Original PCM preserved without trimming or processing. Following the length check the four-check groups are left, right and arithmetic mono, respectively. Each group includes the kit's kept and raw hole checks; identical results are not separate recordings.

PASS: the part's length — T1: the take is 1.000 s against the 1 s of its own call (off by 0.000 s; allowed 0.100 s, 10%; M66)

PASS: no clipping — 0 runs of 3 or more samples at full scale

PASS: not silent — the loudest peak is -8.8 dB (silent is under -45 dB: kit/addenda/007, M13)

PASS: one sound, no hole — 2 sounding parts count; 1 sliver does not (a part counts only if it lasts at least 0.05 s or stands within 30 dB of the take's loudest peak; a sliver bounds no silence, at the head, at the tail or between two parts); the longest silence between two that count is 0.050 s (allowed 0.75 s)

PASS: one sound, no hole — 2 sounding parts count; 1 sliver does not (a part counts only if it lasts at least 0.05 s or stands within 30 dB of the take's loudest peak; a sliver bounds no silence, at the head, at the tail or between two parts); the longest silence between two that count is 0.050 s (allowed 0.75 s)

PASS: no clipping — 0 runs of 3 or more samples at full scale

PASS: not silent — the loudest peak is -10.8 dB (silent is under -45 dB: kit/addenda/007, M13)

PASS: one sound, no hole — 2 sounding parts count; 1 sliver does not (a part counts only if it lasts at least 0.05 s or stands within 30 dB of the take's loudest peak; a sliver bounds no silence, at the head, at the tail or between two parts); the longest silence between two that count is 0.050 s (allowed 0.75 s)

PASS: one sound, no hole — 2 sounding parts count; 1 sliver does not (a part counts only if it lasts at least 0.05 s or stands within 30 dB of the take's loudest peak; a sliver bounds no silence, at the head, at the tail or between two parts); the longest silence between two that count is 0.050 s (allowed 0.75 s)

PASS: no clipping — 0 runs of 3 or more samples at full scale

PASS: not silent — the loudest peak is -13.2 dB (silent is under -45 dB: kit/addenda/007, M13)

PASS: one sound, no hole — 2 sounding parts; the longest silence between two is 0.010 s (allowed 0.75 s)

PASS: one sound, no hole — 2 sounding parts; the longest silence between two is 0.010 s (allowed 0.75 s)

checks passed

Blind review pending. Listening UNKNOWN. No approval or release.


## Dec 21, 2026 (MT): B16968, cassette actions

STATED by evaluate_audio on unnamed copies, not a human hearing. Question: “What do you hear?” Three real replies per file; “b” means the answer missed the requested cassette action, not that it named VHS. All four sets cross the two-of-three flag. Under [addendum 009, section 6](https://github.com/BrandonChurch93/VR-Poker/blob/fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3/kit/addenda/009-cuts-by-the-sound-and-the-words-heard.md#6-a-blind-description-is-evidence-not-a-verdict-m25) this calls for listening first, not a rejection or remake. The earlier attempts without audio remain recorded; no unavailable reply counts toward three.

### T1: Door opening

Source WAV SHA256: 698b9206544d8ff70f8a7312830999a2f5edb450a582e168bc4e48685ad3bf19.

Three of three: b. Zero name the forbidden sound. Listen first.

Attempt 1 (b, misses sounds_like):

> Based on the audio, I hear a single, sharp, mechanical **click or snap**. 
> 
> It sounds like a heavy toggle switch being flipped (like a light switch), a hard plastic clasp or buckle snapping together, or a spring-loaded mechanism (like a stapler or hole punch) engaging.

Attempt 2 (b, misses sounds_like):

> I can hear the following in the audio: clicking, and a switch clicking.

Attempt 3 (b, misses sounds_like):

> I hear a series of mechanical sounds that strongly resemble a firearm being handled. Specifically, it sounds like a magazine being inserted, followed by the slide being pulled back and released (racking the gun), and ending with a sharp click.

MEASURED: [joined checks](https://github.com/BrandonChurch93/VR-Poker/commit/427d176b242fb04f8c6f4ba9ed1a6be7a55a4f18). PCM and Opus cleared the measured balance rule; the MP3 mono fold gives the closing click a 3.091352 dB lead over the opening (limit 3 dB). With the whole sequence started on the close command it starts 1.120 s after the door finishes. The joined file remains out of playback. No new purchase, shipped sound, ledger change or listening verdict.

[Machine record](tape.load.B16968.json) with exact text, source hashes and excluded attempts. Human assessment: UNKNOWN.
