# Page & UI notes

## Entry script size (B2329 (6), B2353 (4))

- **Known cost (MEASURED, headless Chromium, `40cff24f` to `fa74ecc1c`):** the entry script grew by +640,892 bytes minified (`2,076,906` to `2,717,798` bytes; pre-minify `renderedLength` `3,203,022` to `4,010,776` bytes, +807,754 bytes across 205 to 220 modules).
- **Primary contributors (MEASURED, pre-minify):** roughly 450,000 bytes of the growth come from two JSON files imported statically by their respective `played.ts` modules:
  - `src/scenes/donnie/built/arms.json` (+270,593 bytes before minifying)
  - `src/scenes/vince/built/arms.json` (+179,844 bytes before minifying)
  - Total for the two `arms.json` files: 450,437 bytes pre-minify (~70% of the minified delta).
- **Measured impact in headless Chromium (MEASURED):** from the Sit down click to the first seated frame cost 58 ms in headless Chromium, so no loading bar and no code split are added now (B2353 (4)).
- **Real-headset cost:** UNKNOWN (never measured on a real headset).
- **First thing to move out of the entry if a load on a real headset is measured slow:** move `src/scenes/donnie/built/arms.json` and `src/scenes/vince/built/arms.json` out of the static entry bundle (dynamic import / fetch after first drawn frame or on demand).
