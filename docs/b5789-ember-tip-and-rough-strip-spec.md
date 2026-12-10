# B5789 — Words-Only Audit: Ember-Ring `cigarTip` vs Box-Middle, Root Disk List, and Rough Lossless-Strip Bars

Clock read: Thu Dec 10, 2026 (MT). Words and reads alone; no build, no draw, no file cleared, no change to any asset, measure, places file, or test.

---

## Part (1): Home `cigarTip` — Ember Ring vs Box Middle (Base `ae31794f1` and Build `428e15ea`, Both Tiers)

### How the ember ring's points are told apart
In BOTH `sal-head.film.glb` and `sal-head.rough.glb`, the glowing ember at the far end of Sal's cigar is its own dedicated child mesh named **`cigar_3`** with material **`clay_ember.001`** (film) / **`clay_ember`** (rough), containing the **exact same `129` vertices** on both tiers:
- Film cigar meshes: `cigar_1` (`clay_cigar.001`, 288 v), `cigar_2` (`clay_band.001`, 192 v), **`cigar_3` (`clay_ember.001`, 129 v)**, `cigar_4` (`clay_ash.001`, 132 v).
- Rough cigar meshes: `cigar` (`clay_cigar_atlas`, 506 v), **`cigar_3` (`clay_ember`, 129 v)**.

For completeness, a purely geometric fallback (`|axis - farCoord| <= 5 mm` along the longest AABB axis, 87 v on film / 125 v on rough) is also listed below.

### Room-space measurements at `places.tool.ts` rest pose (pinned `places.json.cigarTip = [0.1558, 1.1250, -0.5460]`)

| Tier & Kind | Measure | Room `[x, y, z]` (m) | Distance vs box-middle tip | Distance vs pinned `places.json` |
| --- | --- | --- | ---: | ---: |
| **Film base** | Box-middle tip (`cigarTipOf`) | `[0.155772, 1.125008, -0.545975]` | `0.0000 mm` | `0.0390 mm` |
| **Film base** | Ember `cigar_3` centroid (`n=129`) | `[0.145597, 1.107373, -0.501218]` | **`49.1695 mm`** | **`49.1957 mm`** |
| **Film base** | Ember `cigar_3` box-face (`x=maxX`, `n=129`) | `[0.155862, 1.107470, -0.502180]` | **`47.1758 mm`** | **`47.1964 mm`** |
| **Film base** | Far-5mm geometric slice (`n=87`) | `[0.155841, 1.111290, -0.512437]` | `36.2346 mm` | `36.2551 mm` |
| **Film build** | Box-middle tip (`cigarTipOf`) | `[0.155771, 1.122566, -0.546405]` | `0.0000 mm` | **`2.4672 mm`** |
| **Film build** | Ember `cigar_3` centroid (`n=129`) | `[0.145597, 1.107373, -0.501218]` | **`48.7462 mm`** | **`49.1957 mm`** (`0.000000 mm` vs base) |
| **Film build** | Ember `cigar_3` box-face (`x=maxX`, `n=129`) | `[0.155862, 1.107470, -0.502180]` | **`46.7308 mm`** | **`47.1964 mm`** (`0.000000 mm` vs base) |
| **Film build** | Far-5mm geometric slice (`n=87`) | `[0.155841, 1.111290, -0.512437]` | `35.7908 mm` | `36.2551 mm` (`0.000000 mm` vs base) |
| **Rough base** | Box-middle tip (`cigarTipOf`) | `[0.155772, 1.125008, -0.545975]` | `0.0000 mm` | `0.0390 mm` |
| **Rough base** | Ember `cigar_3` centroid (`n=129`) | `[0.145597, 1.107373, -0.501218]` | **`49.1695 mm`** | **`49.1957 mm`** |
| **Rough base** | Ember `cigar_3` box-face (`x=maxX`, `n=129`) | `[0.155862, 1.107470, -0.502180]` | **`47.1758 mm`** | **`47.1964 mm`** |
| **Rough base** | Far-5mm geometric slice (`n=125`) | `[0.155841, 1.111290, -0.512437]` | `36.2346 mm` | `36.2551 mm` |
| **Rough build** | Box-middle tip (`cigarTipOf`) | `[0.155771, 1.122566, -0.546405]` | `0.0000 mm` | **`2.4672 mm`** |
| **Rough build** | Ember `cigar_3` centroid (`n=129`) | `[0.145597, 1.107373, -0.501218]` | **`48.7462 mm`** | **`49.1957 mm`** (`0.000000 mm` vs base) |
| **Rough build** | Ember `cigar_3` box-face (`x=maxX`, `n=129`) | `[0.155862, 1.107470, -0.502180]` | **`46.7308 mm`** | **`47.1964 mm`** (`0.000000 mm` vs base) |
| **Rough build** | Far-5mm geometric slice (`n=125`) | `[0.155841, 1.111290, -0.512437]` | `35.7908 mm` | `36.2551 mm` (`0.000000 mm` vs base) |

**Why the 47–49 mm gap exists:** Sal's cigar tilts forward (`+Z`) and downward (`-Y`) in `own.node` space. `cigarEndsOf` sets `tip = (box.max.x, box.center.y, box.center.z)`, which places the reported tip `44.8 mm` behind (`-Z`) and `17.6 mm` above (`+Y`) the actual glowing ember `cigar_3` — halfway back toward the mouth along the cigar's diagonal. On the axial-taper build `428e15ea`, `cigar_3` moves `0.000000 mm` on both film and rough, whereas the full-cigar AABB center drops `2.47 mm`.

### What reading the tip from the ember ring itself would change
- **Code file and lines**: `src/scenes/sal/built/measure.ts`, lines 9 and 17–46 (`cigarTipOf` / `cigarEndsOf`): read `tip` from the `cigar_3` (`clay_ember*`) mesh's vertex centroid (or box center) in `own.node` space when present, falling back to the AABB rule if absent. (`cigarRootOf` on line 15 stays untouched.)
- **Step on the standing (base) head vs pinned `places.json.cigarTip`**: **`49.20 mm`** (centroid: `dx=-10.2 mm, dy=-17.6 mm, dz=+44.8 mm`) or **`47.20 mm`** (box-face: `dx=+0.1 mm, dy=-17.5 mm, dz=+43.8 mm`). Both are `> 1 mm`, so `src/scenes/sal/built/places.json` would have to be written **once** (`npm run sal:places`).
- **Rows that would need `places.json` written once (all 7 `< 1 mm` `places.json.cigarTip` suites)**:
  1. `tests/scene.sal.places.test.ts` (l.56)
  2. `tests/scene.sal.all-clips.test.ts` (ll.162, 288)
  3. `tests/scene.sal.actions-props.test.ts` (ll.349–350) — *caveat*: also checks `cigarTipNow` clearances (`idle.2@47` eye smoke `> 0.13 m`, `idle.2@25` rail height, `idle.2@10` cigar-glass, `look-at-his-cards.1@9` card-cigar), which would shift by up to `~49 mm` and must be checked if the ember rule is chosen.
  4. `tests/scene.sal.smoke-track.test.ts` (ll.165–166, 210–211)
  5. `tests/scene.sal.smoke-stress.test.ts` (l.430)
  6. `tests/scene.sal.smokecaption.test.ts` (ll.61, 137, 292, 408) — fallback separation grows from `0.190 m` to `0.293 m` (`> 0.15 m`).
  7. `tests/scene.sal.wrist.test.ts` (ll.317–319)

---

## Part (2): Root Disk Read-Only Scan (Top 20 Folders Two Levels Down from `/` and `/home/user`; Nothing Cleared)

### Top 20 on `/` (two levels down, single filesystem `du -xm --max-depth=2 /`)
1. `/home/user` — `18,080 MB` (contains shared repo `/home/user/workspace/VR-Poker`)
2. `/usr` — `5,293 MB` (system)
3. `/usr/local` — `2,945 MB` (system)
4. `/usr/lib` — `1,276 MB` (system)
5. `/opt` — `579 MB` (system)
6. `/usr/share` — `443 MB` (system)
7. `/usr/bin` — `433 MB` (system)
8. `/opt/pplx-chromium` — `388 MB` (system)
9. `/usr/libexec` — `162 MB` (system)
10. `/opt/uv` — `108 MB` (system)
11. `/opt/pplx-browser` — `84 MB` (system)
12. `/var` — `42 MB` (system)
13. `/var/lib` — `33 MB` (system)
14. `/usr/include` — `28 MB` (system)
15. `/boot` — `15 MB` (system)
16. `/usr/sbin` — `9 MB` (system)
17. `/etc` — `6 MB` (system)
18. `/var/log` — `5 MB` (system)
19. `/var/cache` — `5 MB` (system)
20. `/etc/libreoffice` — `3 MB` (system)

### Top 20 on `/home/user` (two levels down, `du -xm --max-depth=2 /home/user`)
1. `/home/user/workspace/VR-Poker` — `16,779 MB` (shared repo: `.git` `13,041 MB`, `audio` `579 MB`, `node_modules` `358 MB`, `references` `285 MB`, `public` `87 MB`, `pipeline` `64 MB`, `kit` `37 MB`, `out` `28 MB`)
2. `/home/user/.cache` — `477 MB` (shared Playwright/dotslash caches)
3. `/home/user/.local/lib` — `451 MB` (system Python packages)
4. `/home/user/.cache/ms-playwright` — `419 MB` (Playwright browser binary)
5. `/home/user/node_modules` — `195 MB` (pre-installed sandbox node modules)
6. `/home/user/.perplexity` — `164 MB` (harness state + attachments)
7. `/home/user/.perplexity/attachments` — `90 MB` (attachments — untouched)
8. `/home/user/node_modules/react-icons` — `84 MB` (sandbox)
9. `/home/user/.cache/dotslash` — `58 MB` (sandbox)
10. `/home/user/.perplexity/ds` — `57 MB` (harness)
11. `/home/user/node_modules/@img` — `28 MB` (sandbox)
12. `/home/user/.perplexity/binaries` — `18 MB` (harness)
13. `/home/user/node_modules/openai` — `16 MB` (sandbox)
14. `/home/user/node_modules/playwright-core` — `14 MB` (sandbox)
15. `/home/user/.npm` — `13 MB` (npm cache)
16. `/home/user/.npm/_npx` — `12 MB` (npx cache)
17. `/home/user/node_modules/react-dom` — `8 MB` (sandbox)
18. `/home/user/node_modules/@anthropic-ai` — `8 MB` (sandbox)
19. `/home/user/node_modules/pptxgenjs` — `6 MB` (sandbox)
20. `/home/user/node_modules/playwright` — `5 MB` (sandbox)

**Of our own making on root:** ONLY our git objects committed inside the shared `/home/user/workspace/VR-Poker/.git` (`13,041 MB` total across all builders in the project; untouched per standing rule). Zero scratch, sheet, or render folders of our making sit on `/`.

---

## Part (3): Bars for the Lossless Dead-Byte Strip on `sal-head.rough.glb` (Words Alone, No Make)

Scope: pure dead-byte strip only — remove the 4 unreferenced `bufferViews` (`bv[168..171]`, `42,592 B`), close the `13,225 B` orphan hole in BIN (`byteOffset 881,487..894,712`), and remove the 4 dead `bufferViews` JSON entries + 4 B trailing pad (`~244 B`). Do **NOT** drop the `518 B` near-zero sparse entries and do **NOT** re-encode any image (no JPEG). Every single accessor and image stays 100% bit-for-bit identical.

### Bars (all must be MET, none eased)
1. **Accessor byte identity**: For every accessor `0..N-1` in `sal-head.rough.glb` (both base `bufferView` bytes and every `sparse.indices` and `sparse.values` `bufferView` bytes), decoded raw byte length and `sha256` MUST equal build `428e15ea`'s `sal-head.rough.glb` (`0` bytes changed, `0.000000 mm` move on every vertex including band, teeth, and skin).
2. **Image byte identity**: For every embedded image `0..6` in `sal-head.rough.glb`, raw byte length, `mimeType`, and `sha256` MUST equal build `428e15ea`'s `sal-head.rough.glb` (`0` bytes changed, `0` pixel change).
3. **File size forecast**: Resulting `sal-head.rough.glb` size MUST be **`<= 3,341,200 B`** (exact forecast: `3,397,200 - 42,592 - 13,225 - ~244 = ~3,341,139 B`, rounded up to 4-byte GLB alignment = **`~3,341,140 B`**, winning back **`~56,060 B`** under the `3,397,200 B` cap).
4. **Zero-orphan check**: `0` unreferenced `bufferViews` remaining; `0` BIN gaps larger than 3-byte 4-byte alignment padding.
5. **Standing head suite & B5775 7 bars**: Every row of `tests/head.sal-b5766-cigar-teeth.test.ts` (all 7 bars) and all 18 files of `tests/head.*.test.ts` MUST read equal row for row to build `428e15ea` (exact same pass/fail set and exact same measured numbers).
