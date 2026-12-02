# 04 · The look

Project: <FILL: project name, exactly as Brandon says it>.

## 1. The bar

<FILL (Brandon's words, with date): Brandon's own words for the visual standard, reference titles, feel, and what matters most.>

- The approved images (`kit/06-ASSETS.md`) are the bar made concrete. When words and an approved image disagree, the approved image wins except on settled differences.
- See `kit/shared/HOUSE-RULES.md`, Seeing the work (rules 3–3c): aim is 9, minimum is 7 [HOUSE-RULES.md, 3]; a 7 matches at least the weakest picture from work Brandon has called done, with no open severe fault, and a 9 beats all of it [HOUSE-RULES.md, 3a; kit/shared/quality-bar.md, rule 36]; Brandon's eye beats critic scores [HOUSE-RULES.md, 3c].
- Never: <FILL: anti-targets, e.g. cartoon, painterly, flat, plastic, web 3D demo, empty void>.
- Hook: the first `<FILL: hook seconds>` seconds hold a phone viewer with sound off. (films only)

## 2. What sells the subject

<FILL: concrete visual tells that make this subject believable—and the failure modes that give it away—ordered most important first.>

- <FILL: primary visual tell>
- <FILL: secondary visual tell>
- <FILL: additional tells and study references from `references/drafts/`>

## 3. The light

- Mood and rig: <FILL: key light source, direction, colour temperature, fill/bounce, rim light, shadow depth>.
- Practical or internal lights: <FILL: real lights that illuminate nearby surfaces, or "N/A">.
- Shadows stay deep without crushing; main shapes read clearly on a phone.

## 4. The lens and camera (films and 3D)

- Lens and focus: <FILL: focal length / FOV rules, depth of field, focus target per camera>.
- Movement feel: <FILL: weight, parallax, easing, and forbidden moves>.
- Motion blur: shutter `<FILL: shutter degrees>` across frame samples. (films only)

## 5. Exposure, tone and colour

- Work in linear light with `<FILL: tone curve>` and a single grade across the project, locked on the look sample unit.
- Blacks are never crushed and whites never clip except `<FILL: intended bright cores, or "None">`.
- Avoid flat dark bands and fine noise that break into blocks under social-media compression.

## 6. Glow (films and 3D)

- Bloom only on truly bright sources (`<FILL: list sources>`). Never veil the subject or add decorative flares.

## 7. Grain and banding (films and 3D)

- Add fine, even grain after the tone curve and dither before final output so dark gradients never band. Never copy compression artefacts from reference images.

## 8. Samples (computed frames)

- Each computed frame averages its tier's samples in `tiers`, jittered across pixel, lens, and shutter. Never lower `tiers.final` for speed; fix the technique instead.

## 9. Diagnostic views

| View | Shows |
| --- | --- |
| `standins` | Every stand-in part in a flat warning colour |
| `ids` | Flat colour per part or layer |
| `albedo` | Base colour before lighting |
| `normals` | Surface normals |
| `depth` | Distance from camera |
| `<FILL: extra views>` | `<FILL: e.g. motion, texels, cover, light, solo --raw>` |

## 10. The ladder

After 2 rounds in a row with no gain on a scene (no higher score and no fewer open severe faults), stop tuning and change how it is made [quality-bar.md, rule 16]. After 2 more rounds with no gain following that change, flag it on line 1 of the next status beside the approved picture, ask the quality check question for that scene alone, and move to the next lowest scene [quality-bar.md, rule 17]. Log every rung.

1. Fix camera/framing fit, light rig, or grade against the approved image.
2. Change the technique for the failing part (`kit/03-METHOD.md`).
3. Restage within the approved composition so the weakness is not where the eye lands.
4. Enter the fallback chain (`kit/03-METHOD.md`, The fallback chain).

<FILL: optional short symptom checklists for this project, or delete.>
