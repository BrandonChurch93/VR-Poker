# B16916 — a witnessed sip is a record, not a playback request

Development base: 36d0cbae. There is nothing to play. The authored script
row F1.30 is Vince, kind sound, no spoken words, “a sip and a quiet swallow”.
Its released face is silent. Neither F1.30 nor vince.sip_swallow has a
stock effect row in sound/sounds.json or an item in public/audio/manifest.json.
The proposed sound is not an admission. No existing glass, voice, mouth
curve, swallow fragment or generated stand-in supplies this performance.

## Observation contract

The module has no runtime caller. Use one sipRecorder per live join, reading
the state at every simulation tick (not just presented frames). For a
recorded action, pass recordedSip consecutive worldAt states starting at
the action's first tick, not a flat sound log. The capture path reconstructs
the head from the pose tables because the lazy live mouth is not serialized.
A returned frozen value is diagnostic only: playable is always false. No
row is inserted into the world or take; no RNG, clock or asset request.
An incomplete or interrupted observation returns no record. Replay can
recompute the same evidence; that is never a second live trigger.

| Relative tick | Evidence in the three uninterrupted authored clips |
| --- | --- |
| +48 / +52 | Grab at step 12; actual table glass carried from step 13 |
| +92 | First top, step 23, with a finite drawn mouth and positive fill |
| +102 / +108 / +102 | stepDrinks debits clips 1 / 2 / 3 at their midpoints |
| +103 / +109 / +103 | First recorded state showing that debit and matching manSip |
| +112 | Last high step 28; gesturesAt first gives the F1.30 face clock |
| +156 | Step 39, no longer carried; stock sound system writes glass.down_felt |
| +157 | First state that can confirm the one original seat:Vince release |

The world holds the state before systems step its tick. This is why the
debit and return evidence arrive one state later. A positive final 3 mL
consumed to zero counts, but an empty start, a stamp without the numerical
drop, a spill or a stale stamp does not. The ordinary debit is 6 mL.
The observer requires an uninterrupted, uncut clip, a single owned glass,
correct carry throughout and a stable seated action. Occupied and recent
speech use all three speakers and the configured line release interval
(12 ticks); known bookings inside the piece veto it. New speech, interruption,
lost glass, hit, siren and discontinuities stop the observation. A live
queue cannot be reconstructed from information absent from a take; the
offline result concerns recorded evidence, not live delivery or permission.

## Decision

At completion the intended start is **65 ticks in the past**, and the
glass is already down. Even the face onset is 20 ticks late for sip contact.
Do not play, backdate, replay or repurpose a completion record as a new
swallow. To proceed, independently authorize and admit an intact, reviewed
Vince effect with both codec files and verified identity and timing. It
must start at drawn lip contact, reach the quiet swallow around +20 ticks
and finish before +64 ticks relative to contact (60 Hz). That would need
a separate prospective, interruption-aware live and offline effect path,
not a change to the silent face, line route or the existing glass release.
If confirmation after the fact is mandatory, the complete composite cannot
be played in sync under that condition.

## Verification

The controlled tests use real setTable, stepDrinks, native carried-glass
and gesture readers, the stock sound system and serialized WorldTake
slice histories. The paired stock-system run compares the entire take
with and without observation. The live gesture loader and offline
gesturePlan have no eligible offer and request nothing. This is not
an audible render, naturally occurring night or headset test.

    node_modules/.bin/vitest run tests/B16916
    node_modules/.bin/tsc --ignoreConfig --noEmit --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --strict --resolveJsonModule --types node,vite/client src/scenes/sal/puppet/system.ts tests/B16916/*.ts
