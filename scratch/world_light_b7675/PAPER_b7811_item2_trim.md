# B7811 Item 2 — Option C Sparse Trim Audit & Readings

- **Timestamp (MT)**: `2026-12-14 11:01 MST` (`MEASURED`)
- **Rule**: Option C alone (sparse trim; `.git` kept whole, no clone, no copy swap, no reflog lost).

---

## (i) File-and-Line Audit of `audio/` and `public/audio/` Readers (`MEASURED`)

- **Runner** (`scratch/world_light_b7675/run_b7783.mjs`, `run_b7794.mjs`, `run_b7805.mjs`): `0` references to `audio/` or `public/audio/`.
- **Vite dev server** (`vite.config.ts`):
  - `vite.config.ts:309`: `publicDir: "public"` (serves files under `public/`, including `public/audio/`).
  - `0` references to top-level `audio/`.
- **Page & modules as capture mode loads the preset** (`src/`):
  - **`public/audio/` IS READ**:
    - `src/main.ts:308`: `await sound.prepareList();` (capture mode reads the manifest list, plays no sound, creates no audio context).
    - `src/sound/loader.ts:117`: `export const MANIFEST_URL = "audio/manifest.json";` (served from `public/audio/manifest.json`).
    - `src/faces/store.ts:41`: `const manifestUrlFor = (facesUrl: string): string => \`${baseOf(facesUrl)}audio/manifest.json\`;`
    - `src/faces/store.ts:269,276`: fetches optional wordless laugh sidecars `${setFolder(set, manifestUrl)}/${file}.json` (`public/audio/{opus,mp3}/voice/<id>.json`).
    - `src/talk/system.ts:33`: Node fallback `fs.readFileSync(path.resolve(process.cwd(), "public/audio/manifest.json"), "utf8")`.
  - **`audio/`**:
    - **`audio/FORMAT.json` (`3.3 KB`) IS READ** at compile time by **`src/sound/index.ts:21`**: `import format from "../../audio/FORMAT.json";`.
    - **NOTHING** in the runner, Vite dev server, or capture-mode page reads any file under the 5 subdirectories **`audio/voice/` (`356 MB`)**, **`audio/sfx/` (`231 MB`)**, **`audio/music/` (`33 MB`)**, **`audio/records/` (`11 MB`)**, or **`audio/trials/` (`6 MB`)** — **`637 MB`** total.

---

## (ii) Scope of Trim (`MEASURED`)

- **`public/audio/` (`99 MB`)**: **KEPT WHOLE** (read by `src/main.ts:308`, `src/sound/loader.ts:117`, `src/faces/store.ts:41,269,276`).
- **`audio/FORMAT.json` (`3.3 KB`)** (and `audio/LEDGER.csv`): **KEPT** (read by `src/sound/index.ts:21`).
- **Left out of the work tree via sparse-checkout**: **`audio/voice/`, `audio/sfx/`, `audio/music/`, `audio/records/`, `audio/trials/`** (`637 MB` total — zero readers).

---

## (iii) Put-Back One-Liner & Pre-Trim Gate

- **One line that puts the folders back**:
  ```bash
  git sparse-checkout set --cone audio config pipeline/blender/sal pipeline/heads/vince pipeline/look/bench/b1332_men_hands_necks pipeline/look/bench/hands_tools public script sound src tests tools
  ```
- Pre-trim `git status --short`: `0` lines (verified before running the sparse trim).
