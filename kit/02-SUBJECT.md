# 02 · The subject

Project: <FILL: project name, exactly as Brandon says it>.

This file describes what is built. `kit/03-METHOD.md` says how to build it. Where words here and an approved image disagree, the approved image wins, except on a settled difference (`kit/06-ASSETS.md`).

## The world and subject

<FILL: plain description of the setting, main object, characters, or product, and the single rule that holds the world together.>

<FILL (Brandon's words, with date): Brandon's own words for the feel, tone, or core concept.>

- Consistency: <FILL: what stays the same across every scene, state, or screen, e.g. same geometry, same layout, cumulative state, fixed sides of frame>.
- Scale and dimensions: <FILL: real-world dimensions or relative proportions, or "N/A" for non-3D apps>.
- Backdrop and environment: <FILL: sky, room, street, or UI canvas rules>.

## Core parts and behaviour

<FILL: break the subject into its main parts, states, variants, or mechanics. Use one short table or subsection per major group.>

| Part or group | Approved reference(s) | What it is and how it looks | What moves or changes |
| --- | --- | --- | --- |
| `<FILL: part name>` | `<FILL: key id(s)>` | `<FILL: form, surfaces, lights, key details>` | `<FILL: motion, states, damage, or reactions>` |

### States, variants, or progression

<FILL: describe seasons, cooling curve, character options, game levels, or app states in order, and how transitions between them work.>

- Transition rules: <FILL: what happens during a change, what is hidden or revealed, and what must never show mid-change>.
- Motion and physics rules: <FILL: how moving parts, particles, characters, or game entities behave at rest and in action>.
- Fit and layering rules: <FILL: how parts sit together so nothing clips, floats, or passes through solids>.

## The app (games, interactive 3D, apps and sites)

Remove this section for a film-only project.

See `kit/shared/HOUSE-RULES.md`, Portfolio Live link (interactive 3D + film Live link goes to this interactive page; every film still has its public review page).
See `kit/shared/HOUSE-RULES.md`, Seeing the work (rule 5a: hosted apps/sites use live preview links plus screenshots in status messages).

### Layout and controls

- First view: <FILL: what a visitor sees on first paint; avoid menus hiding the hero unless the app is a tool>.
- Wide screen layout: <FILL: panel placement, canvas area, controls, and visual style>.
- Phone and tablet layout: phone size `<FILL: phone size>`, tablet size `<FILL: tablet size>`, minimum touch target `<FILL: size>`, plus <FILL: responsive layout and gesture separation rules>.
- Controls and states: every control works by keyboard, has an accessible name, shows focus, and covers rest, hover, focus, pressed, selected, loading, and disabled states.
- Interface surfaces are never pure black or pure white. Copy lives in `<FILL: copy file path>` and config; no em dashes or exclamation points.

### What a visitor can do

- <FILL: list every user action—click, drag, orbit, keyboard shortcut, randomize, export, share link—and the exact response time or behaviour>.
- Reduced motion: <FILL: fallback behaviour when reduced motion is enabled>.
- No-WebGL fallback (3D only): <FILL: plain page with card still and one sentence>.
- Developer/review menu (optional): <FILL: hidden shortcut key and debug controls for Brandon, excluded from tab order>.

### Performance and audio in the app

- Quality levels: auto-probe `<FILL: probe frames>` frames, step down below `<FILL: min fps>`, <FILL: what changes per level without altering what the subject is>.
- Progressive loading: <FILL: what loads first paint vs. on demand, and loading indicator>.
- App audio: <FILL: silent at first paint until user gesture, or "No sound in the app">; max total audio size `<FILL: max MB or N/A>`.

## The units

A unit is one part of the project judged together (a scene in a film, or a screen, level, or character group in a game or app).

See `kit/shared/HOUSE-RULES.md`, Seeing the work (rules 3–3d) and `kit/shared/quality-bar.md` (rules 29, 51, 54): each unit has 4 fixed stills and 1 fixed clip [quality-bar.md, rule 29]; during build, quality judges on fixed test views before the build freezes [quality-bar.md, rule 51]; no unit is marked finished while quality hours remain [quality-bar.md, rule 54].

| Unit | Built in | What it covers | Approved key(s) | Fixed stills and clip |
| --- | --- | --- | --- | --- |
| `<FILL: look sample unit>` | Phase `<FILL: N>` | `<FILL: shared look and core systems>` | `<FILL: key id(s)>` | `<FILL: 4 stills + 1 clip>` |
| `<FILL: next unit>` | Phase `<FILL: N>` | `<FILL: scope>` | `<FILL: key id(s) or None>` | `<FILL: 4 stills + 1 clip>` |

## Framing checks (films and 3D)

<FILL: list any geometric or camera framing invariants tested automatically from config, e.g. hero fill ratio, macro edge clearance, base width, or "None".>

## Settled differences and rejected directions

- Settled differences (where the build intentionally improves on an approved image): <FILL: list settled points that also live in config, or "None">. See `kit/06-ASSETS.md`, Settled differences.
- Rejected directions from earlier rounds (`references/drafts/`): <FILL: list what Brandon rejected in reference rounds, with his words and date, so the build never drifts back toward them>.
