# B14779 · QA 5 · Response evidence

This is a Node engine check on B14767, not a completed QA gate. The game, script, timing list and pre-existing tests are unchanged from 802f114e207b3ee382032ad9355de4de2dd112cf. The executed tree is 626ba4c19bfdf479abd8af30e520c2fad9c951af on agent/responses-matrix-b14779, whose only additions are under tests/responses-matrix/. This evidence branch instead starts directly at 802f114e207b3ee382032ad9355de4de2dd112cf and does not contain the new tests.

## How to read the evidence

The 28 rows come from kit/02-SUBJECT.md, “What the player can do, and what they notice”. One cell is one row and one input source. A YES is scoped to a representative action in that row. It is not evidence for every variant, all shop products, all contacts, or every line of an exchange. B2 and B3 here are first/small outcomes, B12 is an actual stake rather than completion of the keys hand, C3 is a toast, and the shop examples use different products. See the exercised route beside each source. A NO means this run does not demonstrate the claim, not that dialogue was necessarily absent in the game.

The recorder is opt-in. Vitest spies call the real engine and night constructors, preserve existing after-tick work, register a read-only after-tick callback and note changes to the selected source. They do not synthesize moves, events, lines, time or test results. The normal tests and their assertions still execute. The output is collected by Vitest's JSON reporter via task metadata.

- Start: allowlisted action/test and ID, passing case, mouse or scripted source active at the line's setOffTick, real talk.started on startTick, positive speaking observation, line ID and speaker checked in script/lines.json. Expected IDs in rows.mjs only filter; absent events cannot earn credit. The case's own assertions verify the action. A non-dialogue cue is not counted.
- Full: at least one such line has the whole speaking interval, no observed cut or not-loaded flag, and a non-silent play event with the same ID on the start tick. This is not a waveform or browser decode check. In the JSON, cause is setOffTick, start and end delimit [start, end), ticks is the observed speaking count and until is one beyond the last sampled tick. Some existing tests intentionally stop early. Check all these fields before inferring a defect from a missing full observation.
- Live and capture are engine modes, not an address. Mouse means mouseHands driven by programmatic pointer/keyboard events, not a human, DOM or browser session. Scripted includes scriptedHands, finger/wrist samples, and native ScriptRow tracks. Autoplay cannot receive either credit. C14 and the final hands row include ScriptRow contact strokes computed with the mouse solver; they are not independently authored finger paths. B8 uses a scripted head track for the lean. D3 has a shared scripted lead-in. For B5 and B12 the earlier poker setup uses desktop poker shortcuts; the measured final call or ring movement uses physical inputs. There is no direct injected stake, synthetic broke state or synthetic reply in the new tests.
- The new C2 case uses tests/talk.pourforhand.ts with autoplay off. It checks an actual held pour, glass volume, recognized game event, unchanged ante and Donnie's response. The new C4 mouse case follows one bottle through case pickup, opener and drinking. The take and pop cause the two lines; beer.drink is a table activity, not a third spoken trigger. Keys are staked after two ordinary shortcut showdowns; the cash check includes only emitted man_tops_up amounts. The two ring gestures are checked through the physical reader and keys_staked, including the settle interval.

Not checked here: signed-out hosted address, human interaction, rendering, acoustics, hearing, device performance, or a complete gauntlet pass. No product change, repin, manual signoff or approval is implied.

## Replay

From the repository root on the clean test commit above, use Node 20.20.2 with the lockfile. In a sparse checkout include the source, tests, tools, config, script, sound, audio/FORMAT.json, public/audio/manifest.json and the root files. Keep references out of checkout. The copy below must be a fresh external path under out/. The preflight matches 15 manifest entries including the contact sheet and all 14 configured names. No test needs the master pictures in its working tree.

~~~sh
set -eu
test "$(git rev-parse HEAD)" = 626ba4c19bfdf479abd8af30e520c2fad9c951af
mkdir -p ../out
export VRPOKER_REFERENCE_COPY="$(mktemp -d "$PWD/../out/qa5-reference.XXXXXXXX")"
git archive HEAD:references/approved | tar -x -C "$VRPOKER_REFERENCE_COPY"
(cd "$VRPOKER_REFERENCE_COPY" && sha256sum -c MANIFEST.sha256)
node --input-type=module -e 'import {prepareReferences} from "./tools/lib/reference-setup.mjs"; prepareReferences()'
npm ci --no-audit --no-fund
node_modules/.bin/tsc --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --resolveJsonModule --strict --skipLibCheck --types node,vite/client --ignoreConfig tests/responses-matrix/*.ts
timeout 3840s node tests/responses-matrix/run.mjs ../out/qa5-new
~~~

The runner requires a clean, unchanged HEAD, at least 5 GiB free, and a new external destination. It runs only the 31 selected test files, at most two workers. It returns nonzero on test failure or missing paired starts while still saving an available partial report. A zero exit does not require all full intervals. run.json preserves the exact Vitest arguments. The original destination was ../out/b14779/full1. Replays should use a new destination. Absolute file paths and wall durations in the Vitest report are machine-dependent; compare trigger, start, speaking and play facts rather than raw replay file hashes.
