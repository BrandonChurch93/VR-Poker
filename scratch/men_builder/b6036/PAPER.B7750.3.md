# PAPER.B7750.3 — P3W typed on scratch, the ONE start, and (7), (8) on paper
The men's builder, 11:24 AM MT, Dec 13. Base of every reading here: 0743e0b4. Forecasts pushed first: FORECAST.B7750.1 (e84c9b62), FORECAST.B7750.2 (a41c25c2).

## Misses, mine, first
- C80, a correction to PAPER.B7738.7 and to my mails: P3W as that paper writes it is 20 lines by the diff (19 in the block and 1 call), not "18 lines and 1". I miscounted the block. The text typed is the paper's, letter for letter, with S and C set to 1 and 1. It is over your "19 lines" of B7750 (4) by one and inside the 24 of B7745 (7).
- S3 FELL on the better side: the whole process took 5.41 s by bash time where I forecast 6 to 40 s. The check is green, no red, no limit nearer.
- Two reads were narrowed by rg words not named in the forecast: my own PAPER.B7738.7.md (R3) and vite.config.ts (R6: test, project, include, exclude, name:, browser, environment, pool, setup). R3 was then read whole from l.10 to 33.
- R6 found no line with "vitest" in RUN.B7282.2.md; the command was taken from package.json l.68 ("vitest run") and vite.config.ts l.116.
- No typecheck was run (not granted); vitest does not check types. NOT DONE by name.

## The tree
- Way chosen: a switch of my one checkout in place, no second copy. git checkout -b scratch/men_builder-b7750-p3w 0743e0b4: 0.07 s, root 1,713 MB before and after (MEASURED). de06a74e and 0743e0b4 differ in 2 files (1 line added, 297 taken out); package.json, package-lock.json, the vite and ts configs are the same on the two (H3 STOOD).
- de06a74e put back at 11:23 AM (scratch/men_builder-b7162-top, git status 0 lines).

## P3W, typed: 617c1049d29d3b11caa83b0148d21cb5caaaf160
Branch scratch/men_builder-b7750-p3w, one commit on 0743e0b4, pushed and read back by ls-remote. One file, src/scenes/donnie/built/wear.ts, 20 lines added, 0 taken out. Not named, not offered, not laid. The diff:
```diff
diff --git a/src/scenes/donnie/built/wear.ts b/src/scenes/donnie/built/wear.ts
index 3ad5b0bc1..7e21dcf2e 100644
--- a/src/scenes/donnie/built/wear.ts
+++ b/src/scenes/donnie/built/wear.ts
@@ -52,6 +52,25 @@ export const wornAs = (name: string): { as: "WORN"; world: MaterialName } | { as
   if (world) return { as: "WORN", world };
   return KEPT.includes(plain) ? { as: "KEPT" } : { as: "NEITHER" };
 };
+/** Donnie's painted rough material: its sheen times `cloth` on cloth and `skin` on skin, told by the corner's stored colour. */
+export const PAINTED_SHEEN = { skin: 1, cloth: 1 } as const;
+const sheenBySkin = (m: THREE.Material): void => {
+  if (plainName(m.name) !== "donnie_painted" || m.userData.sheenBySkin) return;
+  m.userData.sheenBySkin = true;
+  const before = m.onBeforeCompile;
+  const keyBefore = m.customProgramCacheKey.bind(m);
+  m.customProgramCacheKey = () => `${keyBefore()}|donnie.sheenBySkin.1:${PAINTED_SHEEN.skin}:${PAINTED_SHEEN.cloth}`;
+  m.onBeforeCompile = (shader, renderer) => {
+    before.call(m, shader, renderer);
+    shader.fragmentShader = shader.fragmentShader.replace(
+      "#include <lights_physical_fragment>",
+      `#include <lights_physical_fragment>
+#if defined( USE_SHEEN ) && ( defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) )
+  material.sheenColor *= mix(${PAINTED_SHEEN.cloth.toFixed(4)}, ${PAINTED_SHEEN.skin.toFixed(4)}, smoothstep(0.54, 0.60, vColor.r) * smoothstep(0.20, 0.25, vColor.r - vColor.g) * smoothstep(0.30, 0.36, vColor.r - vColor.b));
+#endif`,
+    );
+  };
+};
 
 export interface Wear {
   worn: Record<string, MaterialName>;
@@ -71,6 +90,7 @@ export const wearWorld = (
     const how = wornAs(m.name);
     if (how.as === "KEPT") {
       if (!out.kept.includes(m.name)) out.kept.push(m.name);
+      sheenBySkin(m);
       return m;
     }
     if (how.as === "NEITHER") {
```
- Its two numbers are 1 and 1: the line multiplies the sheen colour by mix(1.0000, 1.0000, mask) = 1. BY FILE no px changes; no page was drawn, so that is not MEASURED.
- What does change at 1 and 1: the painted material's program cache key gains "|donnie.sheenBySkin.1:1:1" and its fragment text one #if block: one program compiled under a new key, the same count of programs. NOT MEASURED.

## The ONE start (base 0743e0b4 + 617c1049; 11:23:03 to 11:23:09 AM; exit 0; no retry)
Command: timeout -k 5 300 npx vitest run tests/scene.donnie.body.test.ts tests/world.body.skin.test.ts. Gates before: pgrep 0, root 1,713 MB, memory 6,816 MB. After: root 1,713 MB, memory 6,830 MB, pgrep 0. The print, whole (colour codes taken out), kept at /dev/shm/men_builder-b6106/b7750/run.b7750.txt and out/work/men/b6036/run.b7750.plain.txt:
```

 RUN  v4.1.12 /home/user/workspace/VR-Poker

 ✓  unit  tests/world.body.skin.test.ts (2 tests) 19ms
stderr | tests/scene.donnie.body.test.ts > Donnie Phase 4 body, skeleton, actions, and stand-in head > falls back cleanly to stand-in drawer if loading fails
a built file of Donnie's was not found or did not join: simulated 404 donnie-body.rough.glb

 ✓  unit  tests/scene.donnie.body.test.ts (6 tests) 2810ms
     ✓ satisfies GLB budgets, outward winding, watertightness, and finite geometry on both film and rough  2029ms
     ✓ enforces skeleton contract, stand-in head socket, 15 Hz STEP animations, and 0 neck/head keys  551ms

 Test Files  2 passed (2)
      Tests  8 passed (8)
   Start at  18:23:05
   Duration  4.06s (transform 903ms, setup 0ms, import 1.32s, tests 2.83s, environment 0ms)

exit 0
```
bash time: real 5.410 s, user 5.506 s, sys 1.624 s. "Start at 18:23:05" is the tool's own clock (UTC); 11:23:05 AM MT.

| forecast | read | |
|---|---|---|
| S1 tests/scene.donnie.body.test.ts GREEN, 6 tests, 2.3 to 3.6 s | GREEN, 6 of 6, 2,810 ms | STOOD |
| S2 tests/world.body.skin.test.ts GREEN, under 2.0 s | GREEN, 2 of 2, 19 ms | STOOD |
| S3 exit 0, whole process 6 to 40 s | exit 0, 5.41 s | exit STOOD; the seconds FELL, better side |
| S4 no red row | 8 passed of 8 | STOOD |
| S5 root not under 1,690 MB, memory not under 5,000 MB, print under 1 MB | 1,713 MB; 6,816 MB lowest read; 1,241 bytes | STOOD |

THE KEPT SECONDS, by file, from this run (on scratch, with P3W in): tests/scene.donnie.body.test.ts 2.810 s; tests/world.body.skin.test.ts 0.019 s; the two together as one process 5.41 s (the tool's own Duration 4.06 s). A quarter over the whole: 6.8 s.
What the green does and does not say: the new lines load, and wearWorld runs on the rough body in Node (the body test's l.230 to 232, as PAPER.B7738.7 read them) without a throw. It does not say what is drawn: neither file draws a page. Whether the body test reached sheenBySkin on donnie_painted is BY FILE, not counted by the run.

## (7) What the two tests of record read of his sheen, by file and line (0743e0b4)
- NEITHER reads it. git grep, any case, finds no "sheen" in tests/scene.donnie.body.test.ts or tests/world.body.skin.test.ts (W1 STOOD).
- tests/scene.donnie.body.test.ts: l.13 imports KEPT, WORN, wearWorld, wornAs from wear.ts; l.14 and l.194 ask only that materialNumbers of each WORN world material is defined (satin, denim, clay): no number of it is compared, and the painted material is not in WORN. It reads no onBeforeCompile, no customProgramCacheKey, no shader text (W2 STOOD; W3: no sheen number rides in it).
- tests/world.body.skin.test.ts: l.62 to 65 make a three-chunk shader text and call onBeforeCompile on materials the test makes itself; l.96 asks that their cache key holds "menBodySkinV3". It imports buildLights and the light's two tables (l.9), never wear.ts. l.105 to 113 compare tables typed in the file.
- FORECAST, with P3W's skin number at 0.28 (cloth left at 1): NO row of either file changes; both stay GREEN, 8 of 8. What would differ: the cache key text of donnie_painted ("…:0.28:1") and, in a page, his hands' and neck's sheen colour times 0.28 where the mask is 1. Neither test can see it. So these two files are no proof of the sheen either way; a still would be (not granted).
- What "w028" sets in the light's stills is not mine to say; by my papers 0.28 today is his sheen ROUGHNESS (plan l.35), and P3W's number is a factor on the sheen COLOUR: the two are not the same knob.

## (8) Does either test file pass through src/main.ts l.296 in live mode? BY FILE (0743e0b4): NO
- tests/scene.donnie.body.test.ts imports (l.1 to 14): node:fs, three, GLTFLoader, vitest, src/core/config, src/core/world, src/scenes/donnie/character, parts, built, built/man, built/played, built/shipped, built/wear, src/world/look. tests/world.body.skin.test.ts imports (l.6 to 9): three, vitest, src/core/world (types), src/world.
- No file under src or tests imports a path ending /main (git grep at 0743e0b4: 0 lines; H1 STOOD). Both files ran in the project "unit" (the print), which opens no page.
- The lines themselves: on 0743e0b4, src/main.ts l.287 to 300 is start(): the webgl2 probe, then under isGamePreset the baked pictures and prefetchGlbs. The two lines 07307998 adds at l.295 to 296 are NOT READ by me (07307998 is not in my store); your compare is STATED.
- NOT READ: imports made at run time by a string built in code (none seen in the lines printed).

## Forecasts
F-lines of B7745 as mailed. Of B7750: H1 STOOD, H2 settled (neither), H3 STOOD, S1 STOOD, S2 STOOD, S3 exit STOOD and seconds FELL (better side), S4 STOOD, S5 STOOD, W1 STOOD, W2 STOOD, W3 settled (none). Tree cost forecast under 30 MB and 10 s: 0 MB, 0.07 s, STOOD.

## Processes, by name
git, rg, sed, cat, cut; ONE vitest (the start); no node --check, no python3, no tsc, no fetch. No throwaway copy under tests. Written outside the repo's tree: /dev/shm/men_builder-b6106/b7750/run.b7750.txt (1,241 bytes), time.b7750.txt. Under out/work (not committed): p3w.b7750.diff, run.b7750.plain.txt.

## NOT DONE, by name
A typecheck; any still or page; whether a px changes (BY FILE only); whether USE_SHEEN is set for donnie_painted in a page; the program count; 07307998's two lines; P2; the roughness line; and the reads carried NOT DONE before.

## Standing
Nothing named, offered, laid or joined. Nothing called MET; a read on scratch calls nothing MET. No way chosen; the sheen's mend NOT CHOSEN; P3W typed on scratch is a trial, not a choice. 617c1049 is scratch with every other scratch hash; 47016648 stays the named hash. No test of record changed; no line under src, config or tests outside that scratch tree. I sent nothing to any builder, owner, joiner, reader or the clerk. Headset: UNKNOWN by name; the emulator is not a headset. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.
