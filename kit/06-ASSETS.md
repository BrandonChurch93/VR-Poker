# 06 · Assets

Project: VR Poker.

## The approved images

Fourteen pictures, made in the look chat on Nov 30, 2026, pinned by SHA-256 hash in `references/approved/MANIFEST.sha256`, with their ids in `keys` in the config.

- The eleven of Round 4. Brandon, Nov 30, 2026, 2:22 PM MT: "Round four just finished and it looks great!"
- The three hand pictures of Round 5. Brandon had asked for them (Nov 30, 2026, 12:57 PM MT): "we're going to have to get references for those hands. It's gonna need to match the character art of the other characters." The planner locked H3, H4 and H5 with four written fixes (`settled`, S6 to S9) on its list of Dec 1, 2026, and Brandon gave the go at about 4:44 PM MT without changing the list. He has not said of these three, in his own words, that they look right. So where a hand question is open, the men's sheets (P1 to P3) decide what clay looks like, and the hand pictures decide the shape, the cuffs and the grips.

| File (in `references/approved/`) | Key | Target for |
| --- | --- | --- |
| `VR Poker - R4 P1 - 2400x1792.png` | P1 | `sal`: his body, clothes and proportions, front, side and back |
| `VR Poker - R4 P2 - 2400x1792.png` | P2 | `vince`: the same |
| `VR Poker - R4 P3 - 2400x1792.png` | P3 | `donnie`: the same |
| `VR Poker - R4 F1 - 2400x1792.png` | F1 | `sal`: his face and its four expressions (`faces.expressions`) |
| `VR Poker - R4 F2 - 2400x1792.png` | F2 | `vince`: the same |
| `VR Poker - R4 F3 - 2400x1792.png` | F3 | `donnie`: the same |
| `VR Poker - R4 L - 2400x1792.png` | L | the three men's heights beside each other (`seat.heightsRelativeToVince`) |
| `VR Poker - R4 V1 - 2720x1530.png` | V1 | `room`, `table`: the view from the seat straight ahead; the light, the smoke, the colour |
| `VR Poker - R4 V2 - 2720x1530.png` | V2 | `room`, `table`: the view to the right |
| `VR Poker - R4 V3 - 2720x1530.png` | V3 | `room`, `table`: the view to the left |
| `VR Poker - R4 T - 2720x1530.png` | T | `table`: where everything is and how big the table is. A drawing made in code, not a picture of the look |
| `VR Poker - R5 H3 - 2752x1536.png` | H3 | `hands`: the hand and five grips |
| `VR Poker - R5 H4 - 2752x1536.png` | H4 | `hands`: five more grips |
| `VR Poker - R5 H5 - 2720x1530.png` | H5 | `hands`: both hands at the table from the seat. For the hands only (S6) |
| `VR Poker - Approved Pictures Contact Sheet - 3420x1508.jpg` | none | The first status's overview of the fourteen. Not a critic target |

- Never regenerate, replace or alter an approved image. Verify the hashes in every task (`AGENTS.md`, stop condition 1).
- How they are used: as targets to match and to measure against, and as the pictures a still sits beside. They are never drawn whole in the game, never used as a backdrop, and never cut up for textures. The first view of the page is a frame of the game itself (`kit/02-SUBJECT.md`, The page and the seat).
- The `shop` unit has no approved picture. Its working sheet goes to Brandon at Phase 6 (`kit/13-SHOP.md`, section 9); until he has answered, the unit is judged against the look of the room and the table.
- `references/drafts/` holds the earlier rounds, the rejected hands H1 and H2 of Round 4, and the planning record. Read only. Rejected directions are listed in `kit/02-SUBJECT.md`.

### Settled differences

- `settled` in the config lists the ten points (S1 to S10) where the kit differs from an approved image on purpose. There the kit wins; everywhere else the image wins. Each point says where it comes from.
- Only Brandon adds a settled point, in his own words or through the manager quoting him. A conflict nobody foresaw is logged in `kit/PROGRESS.md`, sent to the manager in one line, and until an answer comes the build stays closest to the approved image.

## Generated and working pictures

- What may be generated (`kit/03-METHOD.md`, Where image generation and other tools help): material sheets and height maps for clay, cloth, plaster, wood and felt; labels with made-up names; the calendar; the card backs and faces; the bills; the pictures on the house card; and working pictures of things that have no approved picture, in `references/working/<thing>/`.
- Pass the approved images as references, so that what comes back belongs to the same world. At most `work.takesPerAsset` takes of one asset; then use the best one and log it.
- A working picture is never a critic target and never the bar. Only a picture Brandon has approved is.
- A generated picture that becomes a texture gets a row in `ASSETS.md` and its recipe (below) before it is used. A texture of the approved look is checked beside the approved picture it serves before it is kept.
- Kept working pictures are attached to a delivered status (`kit/shared/HOUSE-RULES.md`, Seeing the work, rule 4).
- The one working sheet Brandon is shown, the buy menu's (`kit/13-SHOP.md`, section 9), is attached to a status and named by `export.files.shopSheet`. It is not a stop and it does not wait for a pick. The `reference-derby` skill runs rounds that wait for a pick, so it is not used in this plan.
- Never in any picture, generated or built: a real person or a likeness of one; a real brand, logo, label or bank note; a real casino's or card maker's mark; readable text that the kit did not ask for; blood or injury; anything raunchy. The bottle labels, the beer, the calendar, the cards and the bills are made-up designs (S10 for the bills).
- No frame of the game comes from a video generation model.

## Terms of the tools

- In Phase 0, write in `ASSETS.md`, Terms of the tools, one row for each tool that makes a picture, a sound, a voice or a model: the tool, the address of its terms, the date read, and what the terms say about use in a public game and a published video. Label each claim MEASURED, STATED or UNKNOWN (`kit/shared/HOUSE-RULES.md`, Reporting).
- Prefer a tool whose terms clearly allow these uses. A clear restriction goes under "For Brandon to decide" in `kit/PROGRESS.md` and to the manager in one line; it does not block the work, and the approved images are kept either way.

## Music and sounds

- House rules: `kit/shared/HOUSE-RULES.md`, Music and sound. The rules of this project: `kit/12-SOUND.md` for the sounds and the music, `kit/11-TALK.md`, section 7, for the voices.
- The five recordings in `audio/music/source/` are finished pieces under a licence that asks for credit. Their rows are in `ASSETS.md` and their hashes in `music`. They are never edited in place; what the game plays is made from them by `kit/12-SOUND.md`, section 7. If Brandon supplies a piece of his own it is logged as cleared and no licence question is raised (`music.swap`).
- Every kept generated sound and every voice request gets a row in `ASSETS.md` and a committed record in `audio/records/<id>.md`: tool and model, the prompt or text as sent, settings, credits by the API's own answer, takes, measured length, loudness and peak, the check results, listening status `UNKNOWN`, and the date. For a voice record also the voice id.
- Every paid call is in `audio/LEDGER.csv` (`kit/12-SOUND.md`, section 5).

## Built assets

### Sizes and formats

- Models: binary glTF (`.glb`) written by headless Blender, with skeletons, actions and face shapes inside. Geometry compressed with meshopt where the three.js build in use reads it. Draco is not used on a mesh that carries face shapes unless Phase 0 has measured that every shape survives it (`kit/14-FACES.md`, section 8).
- Textures: KTX2 (Basis) where the workspace can make and read it, with PNG or WebP as the fallback, logged. Colour maps in sRGB; normal, roughness, height and light maps as linear data. Light maps keep enough range not to band in the dark corners (`kit/04-LOOK.md`, section 7).
- Two sets from one source: the full set for the `film` and `preview` tiers, and a smaller set for `rough` inside `budgets.rough`. A tier changes how a thing is drawn, never what it is or where it is.
- Sound the game loads: the format `kit/12-SOUND.md` settles in Phase 0; sources stay lossless in `audio/sfx/source/` where the account allows it.
- Size caps: no committed file over `repo.maxFileMb` MB. No shipped file over `repo.hostedFileMaxMb` MB; split a large light map, model or long sound to fit. The whole shipped site fits `budgets.site` (`npm run hostcheck`). See `kit/shared/PERPLEXITY-FACTS.md`, Hosting limits.

### Recipes

Every asset the game loads can be made again from the repo.

- A model, skeleton, action, face shape or light bake is made by a script under `pipeline/blender/`. The script is the recipe. Hand work in a Blender window is not possible here and is not allowed: nothing ships that a script cannot rebuild.
- A `.blend` source that a script reads or writes is committed beside the script while it is under the size cap; otherwise the script builds it from nothing.
- A generated picture or texture has `RECIPE.md` in its own folder under `pipeline/` or `references/working/`: the files it covers, the tool and its version, the inputs, the exact prompt or command, how many takes were made, why this one was kept, and the date.
- A line's performance (`public/faces/`) is made by `npm run faces` from the voice file and its timing data; the command and the versions are its recipe.
- `parts/PARTS.json` holds the hash of every part's file (`kit/05-ARCHITECTURE.md`, Placeholders).

## Third-party files

### Where to look

- Public domain and CC0 collections first: Poly Haven for surfaces and lights, ambientCG for surfaces. Fonts under the SIL Open Font License, served from the site itself and never from another host.
- The two candidate starting heads and their licences are in `faces.templates` and `kit/14-FACES.md`, section 7.
- Code: packages from npm under MIT, Apache 2.0, BSD or ISC licences. A tool under GPL or AGPL may be used at build time under `pipeline/` and never ships to the browser.

### Rules

- Every outside file gets its row in `ASSETS.md` (file, address, licence, credit, date) before it is used.
- Only public domain, CC0, or a licence that clearly allows commercial use in a public game and a published video. A licence that asks for credit gets its line in `CREDITS.md` and on the Credits page in the same commit.
- Nothing taken from a game, a film or a paid pack. No real brand or logo. Open and look at every outside file before it ships.
- Nothing is copied from `BrandonChurch93/metal-cabin`: it is private and this repo is public (`kit/03-METHOD.md`, What has been measured before).
- Web photographs and frames are study references only, in `references/cache/`, which git ignores. At most `work.studySources` of them. They are never traced, never used as a texture and never shipped.

## What is committed

See `kit/shared/HOUSE-RULES.md`, Repos. Nothing here goes to the portfolio in this plan.

| Committed | Not committed |
| --- | --- |
| Code, configs, pipeline scripts, recipes, prompts, sound and voice records, the ledger, scorecards, logs | Takes that were not kept, caches, checkpoints, drawn frames and video chunks (`out/work/`) |
| What the game loads (`public/`), under the caps | Large preview videos (`deliver/`, ignored by git): they reach Brandon attached to a message |
| Kept stills and comparison images (`out/`), kept working pictures with their recipes, the five music recordings, kept sound sources | Study photographs (`references/cache/`), any file over the cap |
| The three kept nights on paper (`out/night/`) | Keys, tokens and passwords, in any form |

Commit built binaries when a unit or a phase lands, after the best take is chosen, not while tuning.
