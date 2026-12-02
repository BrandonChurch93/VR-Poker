# cigar.ash

- Row: `sound/sounds.json`, `cigar.ash` (group fire, order 3, kind piece, 1 s, takes 3, keep 3)
- Source: the ashtray. When: ash tapped into the glass ashtray
- Sounds like (the spec, not edited in the build): a cigar tapped twice on the rim of a heavy glass ashtray
- Must not: a cigarette flick

## Piece 1 (Dec 2, 2026, 2:22:11 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A cigar tapped twice against the rim of a heavy glass ashtray, soft taps. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5884 of 25000. The account read 94520 before and 94520 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:22:07 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cigar.ash.piece1.wav` (192044 bytes, sha256 3584bb2814325abf); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.33 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -4.1 dB; true peak -4.1 dB; loudness -26.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.170 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a cigar tapped twice on the rim of a heavy glass ashtray". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.420 s; the call held 1 whole stretch; loudness -21.8 dB (the RMS of its loudest 0.05 s); brightness 2402 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:22:19 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A cigar tapped twice against the rim of a heavy glass ashtray, soft taps. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5895 of 25000. The account read 94520 before and 94520 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:22:15 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cigar.ash.piece2.wav` (192044 bytes, sha256 3a7e6caf72da33e1); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.55 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -4.5 dB; true peak -4.5 dB; loudness -24.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a cigar tapped twice on the rim of a heavy glass ashtray". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.170 s; the call held 1 whole stretch; loudness -18.4 dB (the RMS of its loudest 0.05 s); brightness 557 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:22:27 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A cigar tapped twice against the rim of a heavy glass ashtray, soft taps. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5906 of 25000. The account read 94520 before and 94520 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:22:24 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cigar.ash.piece3.wav` (192044 bytes, sha256 d2e6e9455a391434); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.35 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -4.6 dB; true peak -3.9 dB; loudness -27.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.160 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a cigar tapped twice on the rim of a heavy glass ashtray". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.400 s; the call held 1 whole stretch; loudness -22.5 dB (the RMS of its loudest 0.05 s); brightness 3191 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cigar.ash.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Pulling adhesive tape." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A single bell ring." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("Nothing."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:32 AM MT
  - 4: "A computer mouse clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: a cigar tapped twice on the rim of a heavy glass ashtray. It must not be: a cigarette flick.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 4 name another thing and miss what the row asks for; ask 3 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cigar.ash.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A ping pong ball bouncing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Water dripping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Tongue clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: a cigar tapped twice on the rim of a heavy glass ashtray. It must not be: a cigarette flick.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cigar.ash.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A ticking metronome." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Two high-pitched metallic dings." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A ticking metronome." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: a cigar tapped twice on the rim of a heavy glass ashtray. It must not be: a cigarette flick.
- The buyer's reading of the texts side by side: FAILED, two of three: description 2 names the row's thing or its kind of sound and nothing the row must not be; descriptions 1 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).



## Piece 1 (Dec 2, 2026, 1:24:56 PM MT)

- Why this call: on a note, new take for piece 1: Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Dry cigar ash crumbling off the tip of a cigar and sifting softly into a glass ashtray, one short, soft, papery hiss, like a pinch of fine dry sand let fall, very quiet and gentle. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 10699 of 25000. The account read 89627 before and 89627 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 20:24:53 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cigar.ash.piece1.note.wav` (192044 bytes, sha256 b549c3942031707f); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.28 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -17.1 dB; true peak -17.1 dB; loudness -40.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -17.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event. The words are the row's own prompt as `sound/sounds.json` has it since kit/addenda/012, sent as written
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.110 s, length 0.770 s; the call held 1 whole stretch; loudness -35.9 dB (the RMS of its loudest 0.05 s); brightness 3309 Hz (spectral centroid)
- On a note from Brandon (`kit/addenda/012-his-answer-at-review-stop-2.md`, section 3.2, M56): Brandon's note, Dec 2, 2026, about 12:30 PM MT. The row's words are the addendum's: sounds like "cigar ash let fall into a glass ashtray: one short, soft, dry, papery hiss as the ash crumbles and sifts down"; must not be "a tap, a knock, a thump, a hand on a table, a sizzle in water, a match, a cigarette flick"
- The prompt is the row's own, sent as written: 265 characters, no word cut and none added (the addendum: "Each prompt is sent as written here; each already asks for one event"). model and prompt_influence are the row's
- The take's own level before any levelling: loudest sample -17.1 dB, true peak -17.1 dB, -40.0 LUFS; the piece's loudest sample -17.6 dB, its loudness -35.9 dB. A quiet take is turned up at no cost when it ships; it is not remade for being quiet (kit/addenda/007, section 3.1)
- The pass marks (the manager's starting numbers for checks that need no ears; measured on the piece as the ship step cuts it):
  - MISS: ash: energy under 500 Hz: 49% of the cut's energy lies under 500 Hz (under 25% asked)
  - MISS: ash: no spike: the loudest sample stands 27.3 dB over the cut's mean level (no more than 18 dB asked: a hiss is even, a knock is a spike)
  - PASS: ash: length: the cut is 0.810 s long (0.25 to 1 s asked)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Piece 1, the remake (Dec 2, 2026, 1:28:46 PM MT)

- Why this call: on a note, remake for piece 1: ash: energy under 500 Hz + ash: no spike; Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Dry cigar ash crumbling off the tip of a cigar and sifting softly into a glass ashtray, one short, soft, papery hiss, like a pinch of fine dry sand let fall, very quiet and gentle. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 10710 of 25000. The account read 89616 before and 89616 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 20:28:43 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cigar.ash.piece1.note.remake.wav` (192044 bytes, sha256 5a64ef6a9bde3ef1); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.35 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -23.8 dB; true peak -23.8 dB; loudness -42.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -24.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.010 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event. The words are the row's own prompt as `sound/sounds.json` has it since kit/addenda/012, sent as written
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.110 s, length 0.730 s; the call held 1 whole stretch; loudness -38.3 dB (the RMS of its loudest 0.05 s); brightness 3645 Hz (spectral centroid)
- On a note from Brandon (`kit/addenda/012-his-answer-at-review-stop-2.md`, section 3.2, M56): Brandon's note, Dec 2, 2026, about 12:30 PM MT. The row's words are the addendum's: sounds like "cigar ash let fall into a glass ashtray: one short, soft, dry, papery hiss as the ash crumbles and sifts down"; must not be "a tap, a knock, a thump, a hand on a table, a sizzle in water, a match, a cigarette flick"
- The prompt is the row's own, sent as written: 265 characters, no word cut and none added (the addendum: "Each prompt is sent as written here; each already asks for one event"). model and prompt_influence are the row's
- The take's own level before any levelling: loudest sample -23.8 dB, true peak -23.8 dB, -42.0 LUFS; the piece's loudest sample -24.0 dB, its loudness -38.3 dB. A quiet take is turned up at no cost when it ships; it is not remade for being quiet (kit/addenda/007, section 3.1)
- The pass marks (the manager's starting numbers for checks that need no ears; measured on the piece as the ship step cuts it):
  - MISS: ash: energy under 500 Hz: 40% of the cut's energy lies under 500 Hz (under 25% asked)
  - MISS: ash: no spike: the loudest sample stands 22.9 dB over the cut's mean level (no more than 18 dB asked: a hiss is even, a knock is a spike)
  - PASS: ash: length: the cut is 0.770 s long (0.25 to 1 s asked)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Piece 2 (Dec 2, 2026, 1:30:18 PM MT)

- Why this call: on a note, new take for piece 2: Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Dry cigar ash crumbling off the tip of a cigar and sifting softly into a glass ashtray, one short, soft, papery hiss, like a pinch of fine dry sand let fall, very quiet and gentle. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 10721 of 25000. The account read 89605 before and 89605 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 20:30:15 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cigar.ash.piece2.note.wav` (192044 bytes, sha256 1bf53c72b681310e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.91 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -26.9 dB; true peak -26.0 dB; loudness -45.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -29.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.090 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event. The words are the row's own prompt as `sound/sounds.json` has it since kit/addenda/012, sent as written
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.910 s; the call held 1 whole stretch; loudness -44.7 dB (the RMS of its loudest 0.05 s); brightness 3983 Hz (spectral centroid)
- On a note from Brandon (`kit/addenda/012-his-answer-at-review-stop-2.md`, section 3.2, M56): Brandon's note, Dec 2, 2026, about 12:30 PM MT. The row's words are the addendum's: sounds like "cigar ash let fall into a glass ashtray: one short, soft, dry, papery hiss as the ash crumbles and sifts down"; must not be "a tap, a knock, a thump, a hand on a table, a sizzle in water, a match, a cigarette flick"
- The prompt is the row's own, sent as written: 265 characters, no word cut and none added (the addendum: "Each prompt is sent as written here; each already asks for one event"). model and prompt_influence are the row's
- The take's own level before any levelling: loudest sample -26.9 dB, true peak -26.0 dB, -45.5 LUFS; the piece's loudest sample -29.7 dB, its loudness -44.7 dB. A quiet take is turned up at no cost when it ships; it is not remade for being quiet (kit/addenda/007, section 3.1)
- The pass marks (the manager's starting numbers for checks that need no ears; measured on the piece as the ship step cuts it):
  - MISS: ash: energy under 500 Hz: 29% of the cut's energy lies under 500 Hz (under 25% asked)
  - MISS: ash: no spike: the loudest sample stands 22.8 dB over the cut's mean level (no more than 18 dB asked: a hiss is even, a knock is a spike)
  - PASS: ash: length: the cut is 0.920 s long (0.25 to 1 s asked)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Piece 2, the remake (Dec 2, 2026, 1:31:10 PM MT)

- Why this call: on a note, remake for piece 2: ash: energy under 500 Hz + ash: no spike; Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Dry cigar ash crumbling off the tip of a cigar and sifting softly into a glass ashtray, one short, soft, papery hiss, like a pinch of fine dry sand let fall, very quiet and gentle. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 10732 of 25000. The account read 89594 before and 89594 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 20:31:07 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cigar.ash.piece2.note.remake.wav` (192044 bytes, sha256 5200eb3d74cc1b47); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.34 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -19.8 dB; true peak -19.1 dB; loudness -37.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -20.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event. The words are the row's own prompt as `sound/sounds.json` has it since kit/addenda/012, sent as written
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.030 s, length 0.780 s; the call held 1 whole stretch; loudness -32.2 dB (the RMS of its loudest 0.05 s); brightness 1701 Hz (spectral centroid)
- On a note from Brandon (`kit/addenda/012-his-answer-at-review-stop-2.md`, section 3.2, M56): Brandon's note, Dec 2, 2026, about 12:30 PM MT. The row's words are the addendum's: sounds like "cigar ash let fall into a glass ashtray: one short, soft, dry, papery hiss as the ash crumbles and sifts down"; must not be "a tap, a knock, a thump, a hand on a table, a sizzle in water, a match, a cigarette flick"
- The prompt is the row's own, sent as written: 265 characters, no word cut and none added (the addendum: "Each prompt is sent as written here; each already asks for one event"). model and prompt_influence are the row's
- The take's own level before any levelling: loudest sample -19.8 dB, true peak -19.1 dB, -37.8 LUFS; the piece's loudest sample -20.1 dB, its loudness -32.2 dB. A quiet take is turned up at no cost when it ships; it is not remade for being quiet (kit/addenda/007, section 3.1)
- The pass marks (the manager's starting numbers for checks that need no ears; measured on the piece as the ship step cuts it):
  - MISS: ash: energy under 500 Hz: 73% of the cut's energy lies under 500 Hz (under 25% asked)
  - MISS: ash: no spike: the loudest sample stands 20.6 dB over the cut's mean level (no more than 18 dB asked: a hiss is even, a knock is a spike)
  - PASS: ash: length: the cut is 0.820 s long (0.25 to 1 s asked)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Piece 3 (Dec 2, 2026, 1:32:10 PM MT)

- Why this call: on a note, new take for piece 3: Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Dry cigar ash crumbling off the tip of a cigar and sifting softly into a glass ashtray, one short, soft, papery hiss, like a pinch of fine dry sand let fall, very quiet and gentle. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 10743 of 25000. The account read 89583 before and 89583 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 20:32:08 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cigar.ash.piece3.note.wav` (192044 bytes, sha256 b2f09a6f1ee854b3); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.58 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -16.9 dB; true peak -16.9 dB; loudness -39.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -17.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event. The words are the row's own prompt as `sound/sounds.json` has it since kit/addenda/012, sent as written
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.100 s, length 0.820 s; the call held 1 whole stretch; loudness -35.4 dB (the RMS of its loudest 0.05 s); brightness 4115 Hz (spectral centroid)
- On a note from Brandon (`kit/addenda/012-his-answer-at-review-stop-2.md`, section 3.2, M56): Brandon's note, Dec 2, 2026, about 12:30 PM MT. The row's words are the addendum's: sounds like "cigar ash let fall into a glass ashtray: one short, soft, dry, papery hiss as the ash crumbles and sifts down"; must not be "a tap, a knock, a thump, a hand on a table, a sizzle in water, a match, a cigarette flick"
- The prompt is the row's own, sent as written: 265 characters, no word cut and none added (the addendum: "Each prompt is sent as written here; each already asks for one event"). model and prompt_influence are the row's
- The take's own level before any levelling: loudest sample -16.9 dB, true peak -16.9 dB, -39.0 LUFS; the piece's loudest sample -17.3 dB, its loudness -35.4 dB. A quiet take is turned up at no cost when it ships; it is not remade for being quiet (kit/addenda/007, section 3.1)
- The pass marks (the manager's starting numbers for checks that need no ears; measured on the piece as the ship step cuts it):
  - PASS: ash: energy under 500 Hz: 21% of the cut's energy lies under 500 Hz (under 25% asked)
  - MISS: ash: no spike: the loudest sample stands 28.0 dB over the cut's mean level (no more than 18 dB asked: a hiss is even, a knock is a spike)
  - PASS: ash: length: the cut is 0.860 s long (0.25 to 1 s asked)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## The five takes on Brandon's note described blind by a tool (written 2:25 PM MT, Dec 2, 2026; asked between 1:37 and 1:39 PM MT)

- No call to ElevenLabs was made and no credits were spent. STATED by a tool (`evaluate_audio`): a model's text, not a hearing. Nobody in the build can hear.
- Each take was given to the tool as a copy under `out/work/described/` whose name says nothing, one ask a take. The five copies were made at 1:37:03 PM MT and each is the take's file byte for byte (MEASURED now, by sha256, the first 16 characters below).
- The texts are word for word as the buyer sent them to the lead at about 1:39 PM MT. They were not kept in a file when they were asked: the pairing of a text with its take is by the order of that mail, which is the order of the copies and the order the takes were bought.
- The question as asked was not kept on disk: UNKNOWN word for word. The build's one question for a blind description is "In a few words, what is heard in this recording? Say only what is heard."
- `cigar.ash.piece1.note.wav` (sha256 b549c3942031707f; the copy `out/work/described/n1.wav`, made 1:37:03 PM MT; asked between 1:37 and 1:39 PM MT; tool `evaluate_audio`): "A person shushing" (STATED by `evaluate_audio`)
- `cigar.ash.piece1.note.remake.wav` (sha256 5a64ef6a9bde3ef1; the copy `out/work/described/n2.wav`, made 1:37:03 PM MT; asked between 1:37 and 1:39 PM MT; tool `evaluate_audio`): "A computer mouse clicking." (STATED by `evaluate_audio`)
- `cigar.ash.piece2.note.wav` (sha256 1bf53c72b681310e; the copy `out/work/described/n3.wav`, made 1:37:03 PM MT; asked between 1:37 and 1:39 PM MT; tool `evaluate_audio`): "Paper crumpling." (STATED by `evaluate_audio`)
- `cigar.ash.piece2.note.remake.wav` (sha256 5200eb3d74cc1b47; the copy `out/work/described/n4.wav`, made 1:37:03 PM MT; asked between 1:37 and 1:39 PM MT; tool `evaluate_audio`): "A zipper zipping." (STATED by `evaluate_audio`)
- `cigar.ash.piece3.note.wav` (sha256 b2f09a6f1ee854b3; the copy `out/work/described/n5.wav`, made 1:37:03 PM MT; asked between 1:37 and 1:39 PM MT; tool `evaluate_audio`): "Wind blowing." (STATED by `evaluate_audio`)
- The row asks for (`sounds_like` of `sound/sounds.json` as it stands after addendum 012): "cigar ash let fall into a glass ashtray: one short, soft, dry, papery hiss as the ash crumbles and sifts down". It must not be: "a tap, a knock, a thump, a hand on a table, a sizzle in water, a match, a cigarette flick". The buyer wrote no reading of pass or fail for any of the five texts.
- What this decides: nothing. A blind description fails no take and buys no remake (`kit/addenda/009`, section 6). No mark was made on these texts; each take's verdict above is by the kit's checks and the manager's marks, which are MEASURED.
- These five were not written through `node pipeline/sound/described.mjs`, so they are not in `audio/records/sounds-heard.json`, `SOUNDS-HEARD.md` or `DESCRIBED.md`, and their counts did not move. The line "Blind description by a tool: not run" in each take's part above was written at the buy, before these asks.
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard them).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:58:03 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Every piece of the row that ships is a cut by the manager's word (kit/addenda/013) from a take bought on Brandon's note; each is levelled as its own line says, and the rule of one loudness for the old pieces is used by none of them.
- `cigar.ash.1`: A CUT BY THE MANAGER'S WORD, at no cost (kit/addenda/013, section 3.1 (M61)), in place of the old piece. From the take `audio/sfx/source/cigar.ash.piece1.note.wav` (sha256 b549c3942031707f, bought on Brandon's note of Dec 2, 2026, about 12:30 PM MT). How: one high-pass over the whole take (second order, 12 dB an octave, 300 Hz, Q 0.707), then a trim at head and tail only, then the fades; no cut inside the take. The stretch 0.11 to 0.44 s of the take (0.330 s), faded in over 0.03 s and out over 0.08 s.
- `cigar.ash.1`: the marks of kit/addenda/012 on the cut, MEASURED before its fades on the mean of the two channels: PASS: ash: energy under 500 Hz: 16% of the cut's energy lies under 500 Hz (under 25% asked); PASS: ash: no spike: the loudest sample stands 14.9 dB over the cut's mean level (no more than 18 dB asked: a hiss is even, a knock is a spike); PASS: ash: length: the cut is 0.330 s long (0.25 to 1 s asked). The kit's own lines on the cut as it ships: PASS: a piece, not a blip: the longest stretch over the silence line (40 dB under the cut's own peak, slices of 0.01 s) is 0.330 s (at least 0.05 s asked); PASS: no clipping: 0 runs of 3 or more samples at full scale; PASS: not silent: the loudest sample is -22.2 dB (silent is under -45 dB). Its 10 ms slices spread by 3.31 dB (standard deviation).
- `cigar.ash.1`: the level, a starting number: it is brought to -34.84 dB by the K-weighted mean level over the whole cut with no gate. As cut it read -46.85 dB by that measure with a peak of -34.60 dBFS; it is turned up 12.01 dB; as it ships the cut reads -35.66 dB with a peak of -22.59 dBFS (the louder channel -22.22 dBFS). MEASURED. `public/audio/opus/sfx/cigar.ash.1.ogg` (4518 bytes, decodes to 0.33 s, loudest decoded sample -22 dB; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cigar.ash.1.mp3` (9236 bytes, decodes to 0.33 s, loudest decoded sample -22.6 dB; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)).
- `cigar.ash.1`: described blind by a tool, with no ElevenLabs credit and no ledger row; what the listening tool itself costs the account is UNKNOWN (STATED by evaluate_audio, Dec 2, 2026, 3:29 PM MT; not a hearing; it fails nothing): a copy of the cut, byte for byte (sha256 dfe73443ad6a6adb), under a name that says nothing, with the one question "In a few words, what is heard in this recording? Say only what is heard.". Its words: "Bullet ricochet followed by an explosion.". Asked 2 times; every answer in the order asked: "I cannot hear any audio. Please provide or attach the recording so I can tell you what is heard." (Dec 2, 2026, 3:00 PM MT); "Bullet ricochet followed by an explosion." (Dec 2, 2026, 3:29 PM MT). The answer in force describes a sound (the manager's call M76). How it sounds: UNKNOWN until Brandon has heard it.
- `cigar.ash.1`: its own lossless cut, holding what ships (the filter where the row has one, the stretch, the two fades, the level): `audio/sfx/cuts/cigar.ash.piece1.wav` (63404 bytes, sha256 dfe73443ad6a6adb); both sets are encoded from it with no filter added
- `cigar.ash.1`: the card's line (the list's field `cardLine`): Cut from a longer take (cigar.ash.piece1.note.wav, 0.11 to 0.44 s of 1.00 s), after one high-pass filter over the whole take (second order, 300 Hz, Q 0.707). kit/addenda/013, section 3.1 (M61).
- `cigar.ash.2`: A CUT BY THE MANAGER'S WORD, at no cost (kit/addenda/013, section 3.1 (M61)), in place of the old piece. From the take `audio/sfx/source/cigar.ash.piece2.note.remake.wav` (sha256 5200eb3d74cc1b47, bought on Brandon's note of Dec 2, 2026, about 12:30 PM MT). How: one high-pass over the whole take (second order, 12 dB an octave, 300 Hz, Q 0.707), then a trim at head and tail only, then the fades; no cut inside the take. The stretch 0.23 to 0.61 s of the take (0.380 s), faded in over 0.03 s and out over 0.08 s.
- `cigar.ash.2`: the marks of kit/addenda/012 on the cut, MEASURED before its fades on the mean of the two channels: PASS: ash: energy under 500 Hz: 14% of the cut's energy lies under 500 Hz (under 25% asked); PASS: ash: no spike: the loudest sample stands 17.9 dB over the cut's mean level (no more than 18 dB asked: a hiss is even, a knock is a spike); PASS: ash: length: the cut is 0.380 s long (0.25 to 1 s asked). The kit's own lines on the cut as it ships: PASS: a piece, not a blip: the longest stretch over the silence line (40 dB under the cut's own peak, slices of 0.01 s) is 0.380 s (at least 0.05 s asked); PASS: no clipping: 0 runs of 3 or more samples at full scale; PASS: not silent: the loudest sample is -19.3 dB (silent is under -45 dB). Its 10 ms slices spread by 3.74 dB (standard deviation).
- `cigar.ash.2`: the level, a starting number: it is brought to -34.84 dB by the K-weighted mean level over the whole cut with no gate. As cut it read -45.32 dB by that measure with a peak of -30.10 dBFS; it is turned up 10.48 dB; as it ships the cut reads -35.53 dB with a peak of -19.62 dBFS (the louder channel -19.25 dBFS). MEASURED. `public/audio/opus/sfx/cigar.ash.2.ogg` (5540 bytes, decodes to 0.38 s, loudest decoded sample -19 dB; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cigar.ash.2.mp3` (10388 bytes, decodes to 0.38 s, loudest decoded sample -19.8 dB; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)).
- `cigar.ash.2`: described blind by a tool, with no ElevenLabs credit and no ledger row; what the listening tool itself costs the account is UNKNOWN (STATED by evaluate_audio, Dec 2, 2026, 3:29 PM MT; not a hearing; it fails nothing): a copy of the cut, byte for byte (sha256 ee88b4feffe7c2e8), under a name that says nothing, with the one question "In a few words, what is heard in this recording? Say only what is heard.". Its words: "A ping pong ball bouncing". Asked 2 times; every answer in the order asked: "No audio was provided." (Dec 2, 2026, 3:00 PM MT); "A ping pong ball bouncing" (Dec 2, 2026, 3:29 PM MT). The answer in force describes a sound (the manager's call M76). How it sounds: UNKNOWN until Brandon has heard it.
- `cigar.ash.2`: its own lossless cut, holding what ships (the filter where the row has one, the stretch, the two fades, the level): `audio/sfx/cuts/cigar.ash.piece2.wav` (73004 bytes, sha256 ee88b4feffe7c2e8); both sets are encoded from it with no filter added
- `cigar.ash.2`: the card's line (the list's field `cardLine`): Cut from a longer take (cigar.ash.piece2.note.remake.wav, 0.23 to 0.61 s of 1.00 s), after one high-pass filter over the whole take (second order, 300 Hz, Q 0.707). kit/addenda/013, section 3.1 (M61).
- `cigar.ash.3`: A CUT BY THE MANAGER'S WORD, at no cost (kit/addenda/013, section 3.1 (M61)), in place of the old piece. From the take `audio/sfx/source/cigar.ash.piece3.note.wav` (sha256 b2f09a6f1ee854b3, bought on Brandon's note of Dec 2, 2026, about 12:30 PM MT). How: one high-pass over the whole take (second order, 12 dB an octave, 300 Hz, Q 0.707), then a trim at head and tail only, then the fades; no cut inside the take. The stretch 0.63 to 0.91 s of the take (0.280 s), faded in over 0.03 s and out over 0.08 s.
- `cigar.ash.3`: the marks of kit/addenda/012 on the cut, MEASURED before its fades on the mean of the two channels: PASS: ash: energy under 500 Hz: 1% of the cut's energy lies under 500 Hz (under 25% asked); PASS: ash: no spike: the loudest sample stands 14.8 dB over the cut's mean level (no more than 18 dB asked: a hiss is even, a knock is a spike); PASS: ash: length: the cut is 0.280 s long (0.25 to 1 s asked). The kit's own lines on the cut as it ships: PASS: a piece, not a blip: the longest stretch over the silence line (40 dB under the cut's own peak, slices of 0.01 s) is 0.280 s (at least 0.05 s asked); PASS: no clipping: 0 runs of 3 or more samples at full scale; PASS: not silent: the loudest sample is -24.0 dB (silent is under -45 dB). Its 10 ms slices spread by 4.52 dB (standard deviation).
- `cigar.ash.3`: the level, a starting number: it is brought to -34.84 dB by the K-weighted mean level over the whole cut with no gate. As cut it read -49.11 dB by that measure with a peak of -37.45 dBFS; it is turned up 14.27 dB; as it ships the cut reads -36.13 dB with a peak of -24.98 dBFS (the louder channel -23.99 dBFS). MEASURED. `public/audio/opus/sfx/cigar.ash.3.ogg` (4687 bytes, decodes to 0.28 s, loudest decoded sample -24.2 dB; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cigar.ash.3.mp3` (8084 bytes, decodes to 0.28 s, loudest decoded sample -24.7 dB; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)).
- `cigar.ash.3`: described blind by a tool, with no ElevenLabs credit and no ledger row; what the listening tool itself costs the account is UNKNOWN (STATED by evaluate_audio, Dec 2, 2026, 3:00 PM MT; not a hearing; it fails nothing): a copy of the cut, byte for byte (sha256 c25116d7984b6475), under a name that says nothing, with the one question "In a few words, what is heard in this recording? Say only what is heard.". Its words: "Someone shushing.". Asked 1 time; every answer in the order asked: "Someone shushing." (Dec 2, 2026, 3:00 PM MT). The answer in force describes a sound (the manager's call M76). How it sounds: UNKNOWN until Brandon has heard it.
- `cigar.ash.3`: its own lossless cut, holding what ships (the filter where the row has one, the stretch, the two fades, the level): `audio/sfx/cuts/cigar.ash.piece3.wav` (53804 bytes, sha256 c25116d7984b6475); both sets are encoded from it with no filter added
- `cigar.ash.3`: the card's line (the list's field `cardLine`): Cut from a longer take (cigar.ash.piece3.note.wav, 0.63 to 0.91 s of 1.00 s), after one high-pass filter over the whole take (second order, 300 Hz, Q 0.707). kit/addenda/013, section 3.1 (M61).
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
