# 09 · QA gauntlet

Project: VR Poker

Run the acceptance list on the frozen build (`kit/08-BUILD-ORDER.md`, Phase 8, step 3). Log pass, fail or not applicable with a command result, file, image or tested address under "QA results" in `kit/PROGRESS.md`.

Brandon stated no cap on full QA passes. The planner's number is `work.gauntletPasses` full passes at most: after them, what still fails is listed with what was tried, and only what a fix touched is checked again.

After fixes, recheck what changed. Report remaining failures and what was tried; a failed required check stays open and blocks a finished claim. If progress stops, surface the blocker rather than running the same checks again. For readiness and below-minimum decisions, see `kit/07-QUALITY-BAR.md` and `kit/shared/HOUSE-RULES.md`, Seeing the work. See `kit/shared/closing-blocks.md` for handoff.

Where the game is tested, and what each can prove:

| Where | How | What it proves |
| --- | --- | --- |
| A desktop browser in the workspace | The live address, opened signed out, with mouse hands | The page, the whole game, the sound events, the loading |
| The headset emulator of the SDK, Quest 3 profile | Scripted hands and controllers | That a headset session starts, the seat is placed, and the same moves work through tracked-hand and controller input |
| `capture` | Takes and scripted nights | Rules, talk, reactions, pictures, repeatability |
| A real headset | Nobody in the build has one | Nothing. Frame rate, comfort and real tracked hands are UNKNOWN and are reported so. `probe` mode is there for Brandon to run |

A check that needs ears is recorded as `UNKNOWN until Brandon has listened`, never as a pass.

## The product

Each row is run at the live address unless it says otherwise. No row waits on wall time: the test steps the tick clock, gives its inputs by tick number, and runs at the rough tier unless its evidence is a picture (`kit/05-ARCHITECTURE.md`, Tests). Evidence is a kept still, a clip, a test report or the text of `state()`.

| # | Path | Expected | Evidence |
| --- | --- | --- | --- |
| 1 | Open the live address signed out, in a fresh browser | The first view of `kit/02-SUBJECT.md`, The page and the seat: a frame of the room, "Sit down", How to play, Credits; nothing covers the men; no sound; the first load inside `budgets.site.firstLoadMb` | Still; measured bytes |
| 2 | "Sit down" at a desktop, first night ever | The introduction (block E1), then the first ante; captions on; Sal teaches each move the first time it is needed (block E2) | Clip; the line ids played |
| 3 | One whole hand by mouse hands | Every row of "How the player makes a move": ante, look, check, bet, call, raise, fold, draw, show down; the pot goes to the right man; the money adds up | Clip; `state()` before and after |
| 4 | Out of turn, too many stacks, too few, taking too long | The answers of that table; the game never moves for the player | Test report with line ids |
| 5 | Every row of "What the player can do, and what they notice" | Each is done once by scripted hands and once by mouse hands, and is answered by a line of its block | Test report: row, how it was done, line id |
| 6 | The help | The watch opens and closes the card; the name of the hand shows under the fan while it is open; "Set my seat again" and "Leave the table" work on a held press; the ranking card can be picked up and read | Stills |
| 7 | Running out | Sal offers the keys hand (block B12). Keys staked and won: the night goes on. Staked and lost: the night ends. Kept for `game.keysHoldSeconds`: the night ends | Three takes; `state()` |
| 8 | The end of a night, and sitting down again | The lamp goes down; the page offers one thing; the next night starts with `game.startMoney` and a welcome back (block E3) | Clip |
| 9 | Coming back after closing the browser | What `kit/11-TALK.md`, section 5, lists is remembered. Storage removed or broken: a first night, no error | Test report |
| 10 | A whole night by the scripted player, three seeds, in `capture` and in `autopilot` | Plays to its end; no stuck turn; no line twice against the rules of the script; exactly 52 cards throughout | The kept nights; test report |
| 11 | The buy menu | Each of the eighteen things in `shop.items` is bought, slid over, used, and answered; the price leaves the player's money; the things in `shop.alwaysComeBack` come back | `kit/13-SHOP.md`, sections 4, 5 and 7; one still per thing |
| 12 | Hands on the men | Every row of `kit/13-SHOP.md`, section 6, for each man; nobody is hurt; the hand goes on | Test report; three clips |
| 13 | Captions | On by default; inside the view; never over a man's face or the player's cards; in step with the voice or, for a line with no voice yet, with its silent timing; hidden by `captions.captureSwitch`; read back right in the reading test (`kit/07-QUALITY-BAR.md`, R8), whose frames are sized by `captions.readingPixelsPerDegree` | The caption measure over a scripted night; the reading test's answers |
| 14 | The headset emulator | "Sit down" starts an immersive session; the table sits `seat.eyeAboveTableM` below the eyes; a scripted hand plays a whole hand with tracked-hand input and again with controllers | Stills; `state()` |
| 15 | The page permission for a headset | The address given for headsets is allowed the feature in `host.xrCheck` | The `hostcheck` record |
| 16 | A phone-width window; a browser without WebGL | The picture of the room and one sentence; nothing that looks playable; no error on screen | Two stills |
| 17 | The page by keyboard only | Every control reached and worked; each has an accessible name and shows focus; no surface pure black or pure white; no em dash or exclamation point in `src/copy.ts` | Test report |
| 18 | The review menu | Every address parameter of `kit/05-ARCHITECTURE.md`, Modes, works with the example in `README.md`; a bad value is repaired with a console note | Test report |
| 19 | `?mode=probe` and `?mode=face` | `probe` ends in text that can be copied; the face viewer plays any line of any man, stepped and smooth | Stills |
| 20 | Loading | No line is called before its sound and face are loaded; no man is seen frozen while something loads | Test with the network slowed |
| 21 | Comfort | Nothing moves the player or the horizon; the fireball, the flare and the lamp change the light over at least a few frames | Frame runs of each |
| 22 | Words | Inside the game only the captions, the help card with the name of the hand, and the house card show words that the game wrote; nothing hangs in the air; all three are read in the reading test of row 13 | A sheet of frames from a whole night |

## The picture

Match captures and measures to the frozen build. Compare approved views, check that no placeholders remain, and log faults, declined issues and fallbacks.

- Every judged view of `kit/07-QUALITY-BAR.md`, Judged views, captured fresh from the frozen commit, each beside its approved picture where it has one. Judged stills at the film tier. Judged clips as the tiers for judging say (`kit/07-QUALITY-BAR.md`, Judged views). `whole.hand` at the preview tier and `formats.preview`, 2 to 4 minutes expected. One comparison image for every key in `keys`.
- One still of every unit beside its approved picture, with its number (`export.files.unitStill`), as shown at Review stop 3.
- `npm run parts` green for every unit: no part in state `stand-in`, no flagged pixel in the `standins` view, no stand-in code path.
- Every measure of `kit/07-QUALITY-BAR.md`, Measures, run on the frozen build and recorded beside its last value.
- The framing checks of `kit/02-SUBJECT.md`.
- Each of the ten settled points (`settled`) checked by name in the stills: for example one cigar on Sal, no ring on the player's hands, no bill that shows 100, plain metal keys, one of each card.
- Nothing from "Not in this project" (`kit/01-BRIEF.md`) is in any frame: no real brand, label or bill, no blood, no panel in the air.
- The last judged round's scores, the fault list of every unit, every declined fault with its reason, and every fallback taken, as they stand in `kit/FAULTS.md` and `parts/PARTS.json`.
- No final film is rendered in this plan, so the pre-render detail check of the house rules is not applicable. The cost of a film frame at 1920x1080 and 3840x2160 is measured for `FILMING.md`.

## The film, sound and card

Film: not applicable, there is none. Portfolio card loop and still: not applicable in this plan. What is checked here:

- The preview of one whole hand (`export.files.previewWholeHand`): frames equal length times rate; H.264 with AAC; plays on a phone; captions on; the mixed sound of its take.
- Every sound above the stop row of `elevenlabs.order` has a kept file and its record with the checks of `kit/12-SOUND.md`, section 6, by the numbers in `elevenlabs.checks`, or is logged as waiting with its cost.
- Every voice record names `elevenlabs.voiceModel` and the voice id of its man. No voice file exists for a line whose record is missing.
- `audio/LEDGER.csv` adds up: every kept file has a row, the rows sum to the total, and the total is at or under `elevenlabs.cap`. The account's own balance is a cross-check only, because other projects spend from it. No call below the stop row was made without Brandon's answer at Review stop 2.
- The mix holds the numbers in `mix` on the preview's sound, by measurement.
- The radio plays its four pieces and Donnie's tape plays in the boombox; each is the committed file by its hash in `music`; no music was generated.
- The Credits page in the game and `CREDITS.md` carry the five lines of `ASSETS.md`, word for word.
- The eight pieces of test talking (nine files: "One hand at the table" also as it sounds in the room) and the samplers, one a group, exist under their `export.files` names and were delivered at Review stop 2.
- Listening status of every sound and voice: as Brandon gave it, or `UNKNOWN`.

## Hosting and the machine

- A clean clone, `npm ci`, `npm run build`: the whole site in `dist/` with only the repo's packages; no Blender, no Python, no outside call.
- `npm run hostcheck`: inside `budgets.site`; no shipped file over `repo.hostedFileMaxMb`; nothing listed in `.vercelignore` is in `dist/`.
- The deploy check of `kit/shared/HOUSE-RULES.md`, Repos: built with the ignore file applied, its folder rules starting with a slash. Vercel's status is read if a project is connected by then; if none is, that is recorded and is not a failure.
- The live address opened signed out in a fresh browser, and a hand played there (`kit/08-BUILD-ORDER.md`, Phase 8, step 2). The address for headsets, if it is a different one, opened the same way.
- `npm test`, `npm run determinism` and `npm run gate -- --phase 8` green on the frozen commit.
- The same take made on two machines: the hash and the PSNR recorded beside the Phase 0 values.
- Frame time per tier in the workspace browser, recorded. Whether a real headset holds a frame rate: UNKNOWN.

## The repo

- `README.md`: the name VR Poker; the live address; how to run, capture and build; the review parameters with one example each; the credits; what is MEASURED and what is UNKNOWN on a real headset.
- `FILMING.md`: everything `kit/01-BRIEF.md`, What Brandon receives, item 4, lists; every event it names plays from an address.
- `ASSETS.md`: a row for every outside file, every kept generated sound and voice, and every tool's terms. `CREDITS.md` complete.
- `references/approved/` equal to its manifest. Nothing under it changed since the first commit of this build.
- `kit/PROGRESS.md`: every section filled or `none`; every decision of the Builder and every call of the manager logged; "For Brandon to decide" and the open items current.
- `parts/PARTS.json`: every part `built` or `fallback`.
- `script/` and `sound/` differ from the planner's commit only by addenda in `kit/addenda/`: `python3 script/make_moments.py --check` green, and the words of every line equal to `script/lines.json` at the commit of its last addendum.
- No key, token or password in any tracked file or in the history of this build: search for key-shaped strings (`sk_` followed by letters and digits) and for long random strings.
- No tracked file over `repo.maxFileMb` MB. Nothing from `BrandonChurch93/metal-cabin` in the tree.
- The repo is public, and the final commit is on `repo.branch` on the remote. `BUILD COMPLETE` says, under Open items, whether the build's machines still need the repo to be public (`kit/shared/HOUSE-RULES.md`, Repos; `kit/08-BUILD-ORDER.md`, BUILD COMPLETE).
