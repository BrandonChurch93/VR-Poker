# 05 · Architecture

What every phase relies on. Inner workings are the builder's choice; a better structure is allowed if it keeps these names and rules, and is logged.

Project: <FILL: project name, exactly as Brandon says it>. Kind: <FILL: film | game | interactive 3D piece (also gets a film) | app or site>.

## Stack

- <FILL: language, build tool, 3D or UI library, test runner, and anything ruled out>.
- A headless browser driver on the workspace's own pinned browser; installing never downloads one.
- `ffmpeg` and `ffprobe` for video and sound (any project with a film).
- Build-time tools live under `pipeline/`: <FILL: tools, or "none">.
- Phase 0 pins every version. <FILL: starting library version and when to move up>.
- One render path in every mode and on every machine: <FILL: render path>.

## Folders

One owner per folder, so agents can work at once. From the blockout on, the build team and the quality team own separate folders; a change across the line goes in `kit/REQUESTS.md` and the lead passes it on. See kit/shared/quality-bar.md, Two teams.

```
config/<FILL: name>.json  every number, id, name and path the kit sets
src/core/          renderer, sampler, seeded random, time, post  (quality team: look settings)
src/world/<group>/ shared look: materials, light, effects        (quality team)
src/scenes/<unit>/ staging, cameras, timing                      (build team)
src/film/          timeline, shots, portfolio loop    films      (build team)
src/ui/  src/app/  interface, state, copy             apps, games, interactive (build team)
src/capture/       the frame interface
public/            what ships
audio/  cut/       music, sound, music map, cut list  films      (build team)
tools/             helper commands
references/        approved/ and drafts/, never rewritten
deliver/           files for Brandon; large films ignored by git
out/               kept stills and clips; out/work/ ignored by git
kit/shared/        house rules and shared files, copied in at Phase 0
```

<FILL: project-specific folders and how units split across agents>.

## The config

- One config file holds every number, id, name and path, validated at startup. No other file repeats its values.
- Startup fails loudly on a missing key, a reference to a unit, key or camera that does not exist, a missing approved picture, or <FILL: the project's own consistency checks>.
- `quality.aim` 9, `quality.minimum` 7 [HOUSE-RULES 3]. `quality.hours`: <FILL (Brandon's words, with date): 12, 24 or 36> [HOUSE-RULES 3].
- The config name, README heading, package name, page title and every exported file prefix are the project name. See kit/shared/HOUSE-RULES.md, Project names.
- Keys the builder may tune, each change logged: <FILL: keys and limits>. Any other key changes only on Brandon's word.

## The state (apps, games, interactive pieces)

- The screen is a function of <FILL: the state's parts> and time. <FILL: how state enters by address or preset, and how bad input is repaired without failing a visitor>.
- Load order and memory: <FILL: what loads first, memory limit>. In `capture`, everything is loaded before a frame is drawn.

## Determinism

A computed frame is a pure function of its index (or its state), the format, the tier and the committed inputs. This is what makes frame-exact recording possible.

- No `Math.random`, `Date.now` or `performance.now` in anything that reaches a pixel. One seeded generator, a named stream per system.
- Film time is frame index divided by frame rate. Motion is either a function of time, or stepped in fixed steps from a seeded start and reachable from a checkpoint, so any frame renders alone and in any order.
- Frame B after frame A equals B on a fresh load; `npm run determinism` proves it.
- Phase 0 measures cross-machine difference (same still, two machines, PSNR logged). Two machines share a shot only above <FILL: minimum PSNR>.
- A frame averages <FILL: samples per tier> samples (pixel, lens, shutter), accumulated in linear light, with grading once after.
- Sound never changes a pixel.

## Placeholders

- `parts/PARTS.json` lists every part with its unit, state (`stand-in`, `built`, `fallback`) and file hash. Nothing is removed from it.
- A stand-in flags itself in code and in a `standins` view. The parts check passes only when the state is not `stand-in`, the hash changed since it was one, and no flagged pixel or code path remains. A relabel never passes. Placeholder scoring: see kit/shared/quality-bar.md, rule 35.

## The frame interface

One object on `window`, at least: `ready`; `info()` (frame rate, format, tier, hashes, versions, stand-ins); `setFormat`; `setDiagnostic`; a call that renders one clean frame or still and resolves when it is drawn; for films, `film()` (frame count, shots, key frames) and `filmState(frame)` (camera and shot, without drawing). <FILL: project-specific calls>.

## Modes

Set by `?mode=`: `live` (what a visitor uses; the live address opens it; not films), `autopilot` (plays the film for a look, never for recording), `capture` (draws only when asked; used by every helper command and the final render), `probe` (frame rate on a real graphics card, ending in copyable text for Brandon; not films). <FILL: other modes, and any hidden menu for Brandon>.

## The helper commands

Scripts in `tools/`, run through npm. The names are fixed because the phases call them; the builder builds them (see `kit/08-BUILD-ORDER.md`). <FILL: commands this project adds>.

| Command | What it gives |
| --- | --- |
| `build`, `caps`, `budget` | The static site; graphics limits; seconds per frame and render time estimates |
| `clock`, `look`, `status` | The quality clock; the look log; status screenshots and preview |
| `still`, `crops`, `compare`, `sheet`, `seq` | A frame; full-size crops; frame beside approved picture; contact sheets; frame runs |
| `measure`, `pack`, `gate`, `determinism` | Measures; reviewer packs; a phase's pass or fail lines; repeatability proof |
| `audiomap`, `cut`, `mix`, `animatic` | Music map, cut list, soundtrack, rough cut (films) |
| `film`, `loop`, `stress`, `render:local` | Film in chunks; portfolio loop; compression check; final render on the MacBook Pro (films) |
| `keep`, `review`, `hostcheck` | Copy outputs to tracked folders; the review page; clean-build size check (sites) |

- Outputs go to `out/work/`; only `keep` and `status` write to tracked folders. Each output carries a record (code hashes, format, tier, machine) and is reused only while it matches.
- A command that can outrun one step (<FILL: minutes>) works in resumable chunks, detached, with a log.
- Every render checks free disk (<FILL: GB>) and deletes frames once their chunk is encoded.

### The quality clock

`npm run clock`, the first command built, keeps `kit/CLOCK.json` by kit/shared/quality-bar.md, rules 6 to 10 and 24 to 25. It logs build time per phase as a measurement only: build work has no hour cap [HOUSE-RULES 3]. A tick after a restart adds no time. The script decides nothing.

### Status pictures

`npm run status` gathers the newest screenshots (<FILL: count and longest edge>), the newest finished preview or the live address, and the status lines. It never waits for a render. Delivery: kit/shared/status.md and kit/shared/HOUSE-RULES.md, rules 4 to 6.

## Recording and rendering (films)

- Recording is frame-exact: each frame drawn alone in `capture` at the film's rate, never screen-recorded. Before and after, check frame count equals length times rate.
- Cloud machines record in software [PERPLEXITY-FACTS]. Never lighten a scene to fit a render.
- Chunks are cut at shot boundaries and encoded with final settings so they join without re-encoding; sound is added at the join. Render agents return chunks as attachments or on their own branch, fetched and never merged.
- Resolution, local render space, detail check, file names: kit/shared/HOUSE-RULES.md, rules 8 to 15.
- `render:local` runs from a fresh clone on Brandon's MacBook Pro with Chrome and its graphics card: `--test` (one still with PSNR, a few seconds, stop), then `--go` (whole film, resumable).
- Formats and encoding: <FILL: final and preview formats, rates, codecs>.
- The rough cut needs no 3D: approved pictures on the cut list with a small shot label. The music map (beats, bars, sections) is checked two ways that need no ears, else falls back to a marked grid. <FILL: music landmarks and cut rules, or "no music">.

## Hosting and the live address

- Live address: <FILL: host and address>. `npm run build` on a clean clone with only the repo's packages makes the whole static site: relative paths, no server code, no outside calls.
- `vercel.json` names build and output; `.vercelignore` lists what must not ship. Deploy check: kit/shared/HOUSE-RULES.md, Repos.
- Limits: <FILL: total size, largest file, first load, build minutes, browsers and devices>; `hostcheck` measures them.
- After each deploy, open the live address signed out in a fresh browser and keep a still. A sign-in wall means it is not public [PERPLEXITY-FACTS].
- The review page is plain HTML where everything plays, never part of the app or a hash. Sections: <FILL: in order>. Look: <FILL: the project's own fonts, colors, controls and wording, so the page feels like part of the project>. For films the public one is made new at the end from `review/` in this repo: kit/shared/HOUSE-RULES.md, Portfolio Live link.

## Tests

Config failure cases; repeatable random, sampling and motion; the clock; films: no gap or overlap in the cut list; apps: saved states round-trip. <FILL: project tests>.
