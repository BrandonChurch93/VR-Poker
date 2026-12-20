# B14795 · Independent check of the combined gameplay join

The tested checkout was detached at B14794 `94cf328739c0421fe0f631a038c46d816e3c13c6`, tree `40497a46f51cad9e91f3017bcf20cf0af6dc8ccd`. The proof branch starts on public `802f114e207b3ee382032ad9355de4de2dd112cf`. No product or test files changed for this check.

Verified bundle SHA-256 `06909440661a92df164cb32d6537b78257d6fa5c643fa20002c10971ee11cdce` and Git prerequisites. The approved subtree hash matched the public base; an external archive copy passed all 15 manifest rows and all 14 configured names. VRPOKER_REFERENCE_COPY points to that copy. The only production changes relative to the public base were src/hands/sources/mouse.ts and src/scenes/table/onmove.ts.

## Input checks

TypeScript passed with npm run typecheck (exit 0). An initial sparse checkout omitted parts/PARTS.json, pipeline/faces/lips_gap.ts and hands_tools/{card_fit,hold_fit}.ts. Including those tracked paths resolved the missing-module errors and their secondary implicit-any errors without source changes.

Vitest 4.1.12, one worker per process, no custom assertion timeouts. The approach and contact files passed 6/6 in 37.17 s. The four stock contact cases covered both hands on rough and film geometry, pin, squeeze and release. The two empty approaches measured from a leaned shoulder through pickup and verified the seated return. Both recorded zero item drift, no ticks beyond 562 mm, and positive clearances. These are simulated mouse hands, not a headset.

| Hand | Press → hold | Empty steps | Peak reach | Peak tick | Largest wrist step |
|---|---|---:|---:|---:|---:|
| Right | 967 → 1027 | 60 | 559.999 mm | 1008 | 35.031 mm |
| Left | 979 → 1029 | 50 | 559.999 mm | 1010 | 35.464 mm |

Run with `./node_modules/.bin/vitest run tests/empty-approach tests/hands.extinguisher-contact.test.ts --maxWorkers=1 --reporter=verbose`. The logs omit checkout paths and wall-clock starts.
