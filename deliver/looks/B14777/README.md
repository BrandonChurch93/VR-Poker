# VR Poker · B14777 · QA row 14

This measures the local IWER Meta Quest 3 profile, not a live URL or physical headset. Actual headset input, frame rate and comfort remain UNKNOWN.

## Status

MEASURED: **6/6 PASS** on the first attempt, exit 0. The run lasted about 65 minutes, ending Dec 20, 2026, 3:24 PM MT. No failed or repeated runs. Both trusted clicks started a granted `immersive-vr` session requiring `local-floor`; the page showed seated with one placement. The emulated eyes were 0.46000004768371583 m above the felt against a 0.46 m target.

| Input | Scripted ticks [start, end) | Frames | Left + right readings | Ante | Check | Fold | Hand ended |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Tracked | [1865, 8061) | 6196 | 12392 tracked | 3921 | 5167 | 5943 | 8060 |
| Controllers | [1876, 8269) | 6393 | 12786 controller | 3921 | 5375 | 6151 | 8268 |

Both first placement snapshots show left and right as `lost` before the scripted input starts. Both report the correct kind after 40 ticks and for every sampled side during play: zero lost ticks, zero page or console errors. Maximum wrist errors were 12.19 mm tracked and 23.75 mm controller. The controller run has its own calibration, different start and later action times. This is not a claim of identical timing or physical tracking accuracy.

The scripted actions in both logs were pushing one stack, knocking and sliding all five cards past the line. The player folded, and both runs continued until the game emitted `hand_ended`; neither proves a player staying in through showdown. The final event is visible in each final state snapshot independently of the runner's stop field.

`emulator_seat.json` is the unedited combined runner result. Recomputing `seatLines` and `lastLine` from those sessions and the source config matched all six lines. The final `hand.json` and `controller.json` checkpoints match each corresponding played record; each includes state snapshots and the full filtered error log. Four distinct 256×144 stereo JPEGs were checked and opened, two per input. Stills keep their original basenames; absolute paths in the records are the external capture paths.

## Method

- Source: clean detached `802f114e207b3ee382032ad9355de4de2dd112cf`, lead/gameplay-096ef406, sparse partial clone. The evidence is in a different worktree. The approved directory is absent in both checkouts.
- Exported `git archive HEAD:references/approved | tar -x -C ../xr14777-approved`, verified with `sha256sum -c MANIFEST.sha256` on that copy (15/15) and compared all 14 configured names. Moved that same directory under external `out/` for the repo verifier. Used `npm ci --no-audit --no-fund` and the repository browser launcher. Free space before play: 17 GiB.
- Setup estimate 11 minutes, two-mode run estimate 74 minutes, reporting estimate 10 minutes. Run began Dec 20, 2026, 2:19 PM MT. One browser at a time. The outer timeout stays inside the worker deadline.
- From the clean source root named `xr14777`:

```sh
export VRPOKER_REFERENCE_COPY=/home/user/workspace/out/xr14777-approved
set -o pipefail
timeout 94m node ../xr14777-run.mjs --seed 8 --inputs hand,controller --out ../out/run14777 2>&1 | tee ../out/14777.log
```

The original seat runner loads the game's own page with `preset=hand.ante`, not a fresh night. It drives one scripted hand from the ante preset in each mode. The first XR placement precedes scripted sampling: see `state.hands` separately from `handsAfter40`, `played.kinds` and `played.lostTicks`. Each mode is a fresh page. The UI click precedes resizing the browser to 256×144. Still captures use the runner's existing stereo readback. No extra frame pumps, move injections, timing or gate changes.

SHA-256 of `tools/emulator/seat.mjs`: `14ceccdbdd7517d1fb4deaa46c3c0833d8c5cd1a6fca698a2189f1a8958eb05c`. The original `tools/emulator/seat-plan.mjs` is imported directly, SHA-256 `a9c1a4549b8b25d41a8938b37998a29b6d928450efb8247b821066e5313191b6`.

## External runner difference

This is the complete delta for the external copy, not a patch to the product. The external runner SHA-256 is `2a8bfdbb6cd01da8c2e0c5b9086895d07d76d2519afc1dac019bd13920a0d742`.

```diff
--- a/xr14777/tools/emulator/seat.mjs
+++ b/xr14777-run.mjs
@@ -14,12 +14,12 @@
 // row words it. THE EMULATOR IS NOT A HEADSET: what a real Quest 3 does stays UNKNOWN.
 import { mkdirSync, writeFileSync, rmSync } from "node:fs";
 import { join, resolve } from "node:path";
-import { createServer } from "vite";
-import { launch, closeBrowser, browserVersion } from "../lib/browser.mjs";
-import { freePort, pngOf } from "../lib/page.mjs";
-import { root, machine, mountainTime, commit, dirty, config, workDir } from "../lib/paths.mjs";
-import { UsageError, main, parse, whole, shown, oneLine, ffmpeg } from "../lib/cli.mjs";
-import { seatLines, lastLine } from "./seat-plan.mjs";
+import { createServer } from "./xr14777/node_modules/vite/dist/node/index.js";
+import { launch, closeBrowser, browserVersion } from "./xr14777/tools/lib/browser.mjs";
+import { freePort, pngOf } from "./xr14777/tools/lib/page.mjs";
+import { root, machine, mountainTime, commit, dirty, config, workDir } from "./xr14777/tools/lib/paths.mjs";
+import { UsageError, main, parse, whole, shown, oneLine, ffmpeg } from "./xr14777/tools/lib/cli.mjs";
+import { seatLines, lastLine } from "./xr14777/tools/emulator/seat-plan.mjs";
 
 export const USAGE = "Usage: node tools/emulator/seat.mjs [--seed N] [--inputs hand,controller] [--ticks 12000] [--no-hand] [--out DIR]";
 
@@ -43,7 +43,7 @@
     writeFileSync(file, pngOf(png));
     const jpg = join(outDir, `${name}.jpg`);
     ffmpeg(["-i", file, "-q:v", "3", jpg]);
-    rmSync(file);
+    // Leave the temporary PNG outside the proof tree.
     r.stills.push(shown(jpg));
   };
   try {
@@ -73,7 +73,11 @@
       [input, HEAD],
     );
     r.before = await page.evaluate(() => ({ on: window.vrPoker.headset.state().on, page: document.body.dataset.page, tick: window.vrPoker.state().tick }));
+    await page.evaluate(() => document.querySelector("#sit").addEventListener("click", (e)=>console.log("B14777 trusted #sit="+e.isTrusted), {once:true}));
     await page.click("#sit");
+    r.click = consoleLines.filter(l=>l.includes("B14777 trusted #sit="));
+    await page.setViewportSize({width:256,height:144});
+    r.viewport = page.viewportSize();
     let state = await page.evaluate(() => window.vrPoker.headset.state());
     for (let i = 0; i < PUMP_CAP && !(state.seat && state.head && (await page.evaluate(() => window.vrPoker.seated()))); i++) {
       state = await page.evaluate(async () => {
@@ -103,15 +107,29 @@
       for (const [k, n] of Object.entries(p.kinds)) total.kinds[k] = (total.kinds[k] ?? 0) + n;
       total.stopped = p.stopped;
     };
+    const save = async () => {
+      const now = await page.evaluate(()=>{
+        const {tick,seed,game} = window.vrPoker.state();
+        const {on,presenting,seated,hands}=window.vrPoker.headset.state();
+        return {tick,seed,on,presenting,seated,hands,game:Object.fromEntries(Object.entries(game).filter(([k,v])=>["number","boolean","string"].includes(typeof v))),events:game.happenings.map(e=>e.kind)};
+      });
+      (r.snapshots??=[]).push(now);
+      const progress = {at: new Date().toISOString(),commit:commit()+(dirty()?"+changes":""),...r,played:total,errors,console:consoleLines.filter(l=>/^(error|pageerror)/.test(l))};
+      writeFileSync(join(outDir,input+".json"),JSON.stringify(progress,null,1)+"\n");
+      console.log(progress.at,input,total.to,total.stopped,total.kinds,total.happenings.at(-1),errors.length);
+    };
     add(await play(40, []));
     r.handsAfter40 = await page.evaluate(() => window.vrPoker.headset.state().hands ?? null);
     await still(`seat.${input}.seated`);
+    await save();
     if (hand) {
       for (let done = 40; done < maxTicks && total.stopped !== "hand_ended"; done += CHUNK) {
         add(await play(CHUNK, ["hand_ended"]));
+        await save();
         if ((done - 40) % 1500 === 0) console.log(`${input}: tick ${total.to}${total.happenings.length ? `, last ${total.happenings.at(-1)}` : ""}`);
       }
       await still(`seat.${input}.hand-end`);
+      await save();
     }
     r.played = total;
     r.handPlayed = hand;
@@ -155,7 +173,7 @@
   const lines = seatLines(sessions, { eyeAboveTableM: cfg.seat.eyeAboveTableM, hand: !o["no-hand"] });
   const record = {
     what: "kit/09-QA-GAUNTLET.md, row 14, in the WebXR emulator (iwer, Meta Quest 3 profile) on the game's own page: Sit down, the seat, a whole hand by emulated tracked hands and again by emulated controllers. The emulator is not a headset: what a real Quest 3 does is UNKNOWN.",
-    label: "MEASURED on this machine by tools/emulator/seat.mjs",
+    label: "MEASURED via external copy of tools/emulator/seat.mjs, viewport 256x144 after the real click, with checkpoints and click logs",
     when: mountainTime(),
     commit: commit() + (dirty() ? "+changes" : ""),
     machine: machine(),
```
