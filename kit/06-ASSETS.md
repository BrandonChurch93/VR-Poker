# 06 · Assets

Project: <FILL: project name, exactly as Brandon says it>.

## The approved images

<FILL (Brandon's words, with date): approval date and reference round(s) kept.>
Pinned by SHA-256 hash in `references/approved/MANIFEST.sha256`.

| File or folder | Target for |
| --- | --- |
| `<FILL: file or folder>` | `<FILL: key id(s) and what it fixes>` |
| `contact-sheet.jpg` | First-status overview; not a critic target |

- Never regenerate, replace, or alter approved images. Verify hashes every task.
- Frame usage: <FILL: textures/reference only, never drawn whole except rough cut and fallback last resort; list any direct backdrop>.
- `references/drafts/` holds earlier rounds (and any spike). Read only.

### Settled differences

- `settled` and `settledAll` in config list intentional differences from approved images; there the kit wins, elsewhere the image wins.
- Only Brandon adds a settled line. Log any unforeseen conflict in `kit/PROGRESS.md` and stay closest to the approved image.

## Generated and working pictures

- Scope: <FILL: working keys (`references/working/`), item sheets (`references/items/`), captures, or material maps (`assets-src/<part>/`)>.
- Pass approved images as references. Cap: `<FILL: max takes per asset>` takes per asset.
- Not critic targets unless Brandon approves them. Attach kept images in delivered status messages (`kit/shared/HOUSE-RULES.md`, Seeing the work, rule 4).
- Forbidden content: <FILL: e.g. no real people, brands, logos, or unrequested text>.

## Terms of the tools

- In Phase 0, log output terms of each image/sound tool in `ASSETS.md` (tool, URL, date, video/web rights). Label claims per `kit/shared/HOUSE-RULES.md`, Reporting.
- Prefer models clearly allowing these outputs. Keep approved images; flag clear restrictions under "For Brandon to decide" in `kit/PROGRESS.md` without blocking work.

## Music and sounds (projects with audio)

Remove if the project has no audio.

- See `kit/shared/HOUSE-RULES.md`, Music and sound (log Brandon's supplied music in `ASSETS.md` as cleared; never raise licence questions).
- Each kept generated sound gets a row in `ASSETS.md` and a committed record in `audio/records/<cue-id>.md` (tool/model, prompt, settings/seed, credits, takes, measured length/loudness/peak, listening status `UNKNOWN`, date).

## Built assets

### Sizes and formats

- Geometry: `<FILL: e.g. compressed binary glTF, or N/A>`.
- Textures: `<FILL: GPU-compressed format + fallback; colour sRGB, data linear; full vs. web sets>`.
- Size cap: every committed file under `<FILL: max committed file MB>` MB (`kit/shared/PERPLEXITY-FACTS.md`, Hosting limits).

### Recipes

Every loaded asset has a committed text recipe in `assets-src/<part>/RECIPE.md` (files, tool/version, inputs, prompt/command, takes, why kept, date) sufficient to rebuild it.

## Third-party files

### Where to look

- Public domain and CC0 collections first (`<FILL: allowed sources>`), plus SIL Open Font License fonts served from the app.

### Rules

- Log every external file in `ASSETS.md` (file, URL, licence, credit, date) before use.
- Only public domain, CC0, or commercial-use licences for these deliverables. No ripped assets, uncleared paid packs, or real brands/logos. Inspect before shipping.

## What is committed

See `kit/shared/HOUSE-RULES.md`, Repos and Portfolio Live link.

| Committed | Not committed |
| --- | --- |
| Scripts, configs, recipes, prompts, sound records, scorecards, logs | Unkept takes, caches, checkpoints, render frames (`out/work/`) |
| Loaded assets (`public/assets/`, `public/fonts/`, `<FILL: extras>`) under cap | Large films and full clips (deliver via chat/review page) |
| Working keys/sheets with manifests, kept stills, supplied music | Web study photos (`references/cache/`), files over cap |

Commit built binaries at unit/phase milestones, not while tuning.
