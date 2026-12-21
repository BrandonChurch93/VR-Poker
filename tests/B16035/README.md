# B16035 · S filming guide

**Timed out, exit 124.** Not a passing validation. No retry. On Dec 21 2026, 02:13:22.059 MT, ran the one authorized address walk from clean detached [S 1bd7c8a5c0f5495a0f7215bfbebd81e563a4f206](https://github.com/BrandonChurch93/VR-Poker/commit/1bd7c8a5c0f5495a0f7215bfbebd81e563a4f206), tree c37167be2676b8d499c251dcb299f5814af715ca. Exact [guide](https://github.com/BrandonChurch93/VR-Poker/blob/1bd7c8a5c0f5495a0f7215bfbebd81e563a4f206/FILMING.md) blob af8c5a27620235a701e459bdc99074adab313ba0.

    npx tsx tools/lib/gate-plays.ts --out out/work/gate/phase7.plays.json

MEASURED: 16,009,392,128 bytes free at start. Dedicated PGID 6953; 120 s estimate; timeout -s KILL 235s (uutils coreutils 0.8.0). The timeout wrapper and npm leader exited, but descendants were still in that group at 245 s. The [console](late-console.txt) and [record](late-plays.json) were written at 02:17:28.016 MT, 245.957 s after launch, past both the deadline and twice the estimate. Explicit group SIGKILL at 02:17:29 found no remaining process. The late record reports 36 of 36 and 26,647 ticks; these observations do not override the timeout. No browser, full night, film render, deployment or full gate. Clean git status after the run.

Sparse S checkout started at 02:13:09.397 MT, 16,906,739,712 free bytes. 9.540 seconds, 90 s estimate / 175 s timeout, PGID 6619. Matched 8,370 tracked files to Git. Independent permission-preserving copy of the locked R dependencies without Vite caches after identical package and lock; all nine pins verified. Node 20.20.2, npm 10.8.2. The verified copy under out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 matched all 16 blob IDs and 15 SHA256 entries; VRPOKER_REFERENCE_COPY pointed there. No protected original checked out. Separate receipt worktree.

## Separate document readers

The authorized [stock readers](readers.txt) ran once at 02:17:55.130 MT, exit 0 in 1.216 seconds; PGID 7555, estimate 10 s / explicit group SIGKILL at 19 s, 15,931,785,216 → 15,931,777,024 free bytes. Called [the Phase 7 functions](https://github.com/BrandonChurch93/VR-Poker/blob/1bd7c8a5c0f5495a0f7215bfbebd81e563a4f206/tools/lib/gate3.mjs#L781-L790) directly without the full gate. filmingHoldsLine found all ten topics, readmeParametersLine found examples for all nine parameters. For filmingLine, used the preset and gag names from `npx tsx tools/lib/gate-facts.ts`, IDs from script/lines.json and the late record. It recognized all five required event categories and all 36 late results; this is an interpretation of the late output, not a timely address pass.

SHA256:

    a936ce870ef7039cdc53cc01332a4a1c2a79cee1bea63fa39cc434c465711fdc  FILMING.md
    815670988dfbcf34ca2589c0107d22fbe49cd92f13c82311c965e8a4f31c3d03  README.md
    df6f9d2f49a00727d2b39b469aecfd508219cd6794d08c3088a5415a7f54ec11  tools/lib/gate-plays.ts
    c2b60050dc0c2a44542101c174b1eea1c058559153c838b2e135ed8b2faa48ed  tools/lib/gate3.mjs
    1ba5ab8dc6d28ed0a8934d6f63c33338d06b5a1dcc35ea7dd76c81cb72f73026  tools/lib/gate-facts.ts
    230a7aa2e00a2904247b059b8fdaa6000e90666a0aee94193ab1637c4dcd71c3  script/lines.json
    c3601487bcb337ede832ff7fb93ef526af610135c47392772704681e8e22d534  late-console.txt
    19ab1812674861fd0dd47a24ec6a8dc7a3aca5adebb3fafc2d2026721b23df07  late-plays.json
