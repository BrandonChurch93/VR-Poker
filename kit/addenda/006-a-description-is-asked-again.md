# 006 · A blind description is asked again before it fails a take

Project: VR Poker. Addendum 006, Dec 2, 2026, by the manager, who planned this kit.

This file is the manager's call M12 (Dec 2, 2026, sent to the build chat with this file; the build's log gives the time). It changes how one check of `kit/12-SOUND.md`, section 6, is run: the Blind description. Everything else in the kit stands.

## 1. What Brandon said

Nothing about this check. The call is the manager's, and he can reverse it.

## 2. What was measured

- MEASURED by the build, Dec 2, 2026 (Fault F2 in `kit/PROGRESS.md`): the description tool was given a row file that was silent (loudest sample -91.0 dB) and answered "The sound of someone clearing their throat". The tool can name a sound where there is none.
- So one description is weak evidence. It is still the only check of what a sound is that needs no ears, and it stays.

## 3. The rule

- Order. A file is described only after its measured checks pass: it exists, decodes, has its length, is not silent and is not clipped. A file that fails a measured check is not described.
- A first description that passes (it names nothing in `must_not` and does not miss the thing in `sounds_like`) goes on the record, and the take passes this check, as before.
- A first description that fails is not yet a failed take. The same file is described twice more, each time with no hint and without the earlier answers. All three go on the record.
- The take fails this check only if at least two of the three descriptions fail it. Then section 4 of `kit/12-SOUND.md` holds as written: remade once, at once, with the reason on the record.
- If only one of the three failed, the take passes this check. The record says that it was described three times and failed once, and the row is named at Review stop 2 among those to listen to first.
- For the cues and the wordless sounds of the talk nothing changes: there a description buys no remake at all. The machine checks of a voice line are the four of `kit/11-TALK.md`, section 7. Their descriptions are kept in the scene's record and in `audio/records/CUES-HEARD.md`, each with its file's loudest sample beside it.
- The asks cost no ElevenLabs credits (MEASURED by the build, Dec 2, 2026). If the tool is not callable, the record says `not run`, as the kit says, and that is not a failure.

## 4. Why

- A remake bought on one wrong description spends credits and can put another take in the place of one that was right. Two more asks cost no credits.
- A sound that really is the wrong sound still fails, and is still remade at once. Nothing is given up in what the game sounds like.

## 5. What the build does with it

- The buying command asks again as section 3 says. The record of a take holds every description with its time.
- One test: a description that fails once and then passes twice starts no remake; one that fails twice starts one.
