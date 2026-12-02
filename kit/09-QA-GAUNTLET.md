# 09 · QA gauntlet

Project: <FILL: project name, exactly as Brandon says it>

Run the acceptance list on the frozen build. Log pass, fail or not applicable with a command result, file, image or tested address under “QA results” in `kit/PROGRESS.md`.

<FILL (Brandon's words, with date): cap on full QA passes, if requested; otherwise none>

After fixes, recheck what changed. Report remaining failures and what was tried; a failed required check stays open and blocks a finished claim. If progress stops, surface the blocker rather than running the same checks again. For readiness and below-minimum decisions, see `kit/07-QUALITY-BAR.md` and `kit/shared/HOUSE-RULES.md`, Seeing the work. See `kit/shared/closing-blocks.md` for handoff.

## The product (games, interactive 3D, apps and sites)

Verify startup, main tasks, input, layout and accessibility on the intended devices. Test state, reloads, links and fallback behavior where promised. Keep evidence from real use.

<FILL: critical paths, expected results, devices and evidence>

## The picture

Match captures and measures to the frozen build. Compare approved views, check that no placeholders remain, and log faults, declined issues and fallbacks. For films, see `kit/shared/HOUSE-RULES.md`, Resolution and rendering, for pre-render detail checks.

<FILL: required comparisons, visual checks and evidence>

## The film, sound and card (where applicable)

Verify requested cuts, files, timing, sound and card behavior against the plan. Check that the exported files play. See `kit/shared/HOUSE-RULES.md`, File names, Music and sound, Voiceover and Portfolio Live link.

<FILL: film, sound or card acceptance checks and proof, or not applicable>

## Hosting and the machine

Build from a clean clone and run the planned checks. If hosted, open the deployed product and applicable review page as a visitor. See `kit/shared/HOUSE-RULES.md`, Repos and Portfolio Live link.

<FILL: build and deployment commands, device or render checks and evidence>

## The repo

Verify the README, asset records, approved references, required files and the decision log. Check that no secrets are tracked and the intended revision is pushed.

<FILL: project-specific files, records and evidence>
