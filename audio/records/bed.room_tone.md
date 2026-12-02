# bed.room_tone

- Row: `sound/sounds.json`, `bed.room_tone` (group beds, order 1, kind loop, 30 s, takes 1, keep 1)
- Source: the room itself. When: always, lowest layer; never drops out
- Sounds like (the spec, not edited in the build): the quiet of a closed back room late at night: faint air, a low building hum, a refrigerator compressor somewhere beyond the wall
- Must not: hiss, wind, drones that sound musical, any event you could point at

## Take 1 (Dec 2, 2026, 1:04:59 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Room tone of a small closed back room of a bar late at night, very quiet air, faint low hum of a refrigerator compressor beyond a wall. Steady field recording, no music, no voices, no sudden events."
- Settings: duration_seconds 30, prompt_influence 0.5, loop true, output_format pcm_48000
- Credits: planned 330, charged 330 by the API's character-cost header; running total 653 of 25000. The account read 99992 before and 99992 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:04:53 GMT; character-cost: 330; content-type: audio/pcm; content-length: 5760000
- File kept: `audio/sfx/source/bed.room_tone.take1.wav` (5760044 bytes, sha256 47ba83528c8a04bf); raw 16-bit PCM at 48000 Hz, read as 2 channels (30.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 30.000 s, 48000 Hz, 2 channels; loudest sample -26.1 dB; true peak -26.0 dB; loudness -37.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 30.000 s against the row's 30 s (off by 0.000 s; allowed 3.000 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -26.2 dB (must be above -30 dB)
  - PASS: the loop's join: the step from the last sample to the first is 0.00090; the largest step between neighbours within 0.05 s of the join is 0.00316 (allowed 1 times that)
  - PASS: the loop's two ends: the first second is -38.7 dB and the last -38.4 dB (0.31 dB apart; allowed 1 dB)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `bed.room_tone.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Airplane cabin humming." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "An engine running." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A continuous engine hum." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: the quiet of a closed back room late at night: faint air, a low building hum, a refrigerator compressor somewhere beyond the wall. It must not be: hiss, wind, drones that sound musical, any event you could point at.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 1:57:40 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `bed.room_tone`: take 1, a loop of 30.000 s; not turned down or up (true peak -26 dB). The loop check on the source: PASS: the loop's join: the step from the last sample to the first is 0.00090; the largest step between neighbours within 0.05 s of the join is 0.00316 (allowed 1 times that); PASS: the loop's two ends: the first second is -38.7 dB and the last -38.4 dB (0.31 dB apart; allowed 1 dB)
  - Set `opus`: `public/audio/opus/sfx/bed.room_tone.ogg` (443839 bytes, decodes to 31 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 30.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 1488000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00089; the largest step between neighbours within 0.05 s of the join is 0.00310 (allowed 1 times that); PASS: the loop's two ends: the first second is -38.7 dB and the last -38.4 dB (0.25 dB apart; allowed 1 dB)
  - Set `mp3`: `public/audio/mp3/sfx/bed.room_tone.mp3` (745364 bytes, decodes to 31 s by ffmpeg), shipped WRAPPED: the game loops the stretch 0.5 to 30.5 s. The loop check on the decoded shipped file: PASS; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)
    - wrapped (the loop's last 0.5 s in front, its first 0.5 s behind; the check is run on the stretch between): PASS; decoded to 1488000 samples; PASS: the loop's join: the step from the last sample to the first is 0.00091; the largest step between neighbours within 0.05 s of the join is 0.00312 (allowed 1 times that); PASS: the loop's two ends: the first second is -39.0 dB and the last -38.7 dB (0.30 dB apart; allowed 1 dB)
- `bed.room_tone`: its own lossless cut, holding what ships (the loop alone, 30 s, without the 0.5 s the shipped files carry in front and behind; the level): `audio/sfx/cuts/bed.room_tone.piece1.wav` (5760044 bytes, sha256 47ba83528c8a04bf); both sets are encoded from it with no filter added
- `bed.room_tone`: its loudness as the mix measures it (M31; `levelLufs` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): opus -40.4 LUFS (integrated, gated (BS.1770)), mp3 -40.6 LUFS (integrated, gated (BS.1770)). The row is a bed by the mix's rule (order 1, a loop, or the group beds).
- `bed.room_tone`: the page plays this row with no place (its row of the sound log has source "room" and no `at`), each channel as it is. By the manager's call M42 (Dec 2, 2026, 7:53 AM MT) its listed loudness is BS.1770 over BOTH channels of the shipped file (`levelLufs` of tools/lib/mixer.mjs given the two channels), not the one-channel number of the line above: opus -37.23 LUFS over both channels (listed as -37.2), -40.4 as one channel; mp3 -37.5 LUFS over both channels (listed as -37.5), -40.6 as one channel. MEASURED. No file was changed.
- LISTEN TO FIRST at Review stop 2: `bed.room_tone` listed for its level (the manager's call M42, Dec 2, 2026, 7:53 AM MT; no sound file was changed and nothing was bought): the page plays this bed with no place, so both channels of its file sound, each as it is. The list had -40.4 LUFS for it: that is the file folded to one channel, which is not what plays. The list has -37.2 LUFS now: the file's loudness over both channels (BS.1770; -37.23 MEASURED on the shipped file). The page sets a bed's level from the list's number, so this bed now plays 3.2 dB lower than it did. By the list's own numbers it plays at -43.03 LUFS now and played at -39.83 before; the kit's level for a bed is -43 LUFS (mix.voiceLufs less mix.bedsBelowVoiceDb). STATED by the tools' owner, measured on this list as the page plays it (passed on by the lead, Dec 2, 2026, 8:20 AM MT): -43.04 LUFS now, -39.84 before. How it sounds is UNKNOWN: nobody in the build has heard it. The record: audio/records/NO-PLACE.md.
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
