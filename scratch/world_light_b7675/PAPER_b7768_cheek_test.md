# B7768 Item 4 Paper — Minimal Scratch Test for Donnie's Cheek Blotch (On Paper Only, No Start)

- **Timestamp (MT)**: `2026-12-13 12:12 PM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Paper only; zero starts, not typed as a test file, not sent to Donnie's head's builder; nothing named, offered, or laid; no bar MET (`STATED`).
- **Reads named first (`MEASURED`)**: `tests/world.donnie.forehead-r240.browser.test.ts:1–130`, `tests/world.donnie.laugh-lip-r255.browser.test.ts:1–155`, `config/showcase.json:143–195`, `/dev/shm/b7744_out/v1_film_base.png`, copy of `references/approved/VR Poker - R4 F3 - 2400x1792.png` in `/tmp/b7768_f3_copy.png`.

---

## 1. Specification (`MEASURED` on existing stills & `F3` copy; `STATED` bar)

- **Approved picture's copy**: copy of `references/approved/VR Poker - R4 F3 - 2400x1792.png` (Donnie's four-expressions sheet: top-left neutral for **at rest**, top-right laugh for **at the laugh**).
  - Measured on `/tmp/b7768_f3_copy.png`:
    - `F3` top-left (rest): forehead `R/G = 1.2519`, mean cheeks `R/G = 1.3886` (`ckL 1.4589`, `ckR 1.3183`), `ck/fh` `R/G` ratio = **`1.1092`** (max single cheek `1.1653`).
    - `F3` top-right (laugh): forehead `R/G = 1.2485`, mean cheeks `R/G = 1.4496` (`ckL 1.4930`, `ckR 1.4062`), `ck/fh` `R/G` ratio = **`1.1611`** (max single cheek `1.1958`).
- **View & states**: `1280x720` `room.v1` still (`preset=hand.before-draw`, `seed=1987`, `dart=0`) on both `film` and `rough`, in two states:
  - **At rest**: `action = "idle"`, `w.talk.speaking.length = 0`, `w.tick = 1200`.
  - **At the laugh**: `action = "laugh"`, `lineId = "F1.31"`, `w.tick = 1260`, `PEAK_SOUND` voice-JSON route stub (matching `tests/world.donnie.laugh-lip-r255.browser.test.ts:15, 72–118`).
- **Boxes (`1280x720` `room.v1`, `MEASURED` on `v1_film_base.png`)**:
  - **Cheek blotch box**: `[1105, 240, 1145, 260]` — today reads `[195.9, 98.1, 72.7]`, **`R/G = 1.9961`**.
  - **Clean reference skin box** (lower cheek directly beneath blotch, same lighting angle): `[1105, 275, 1145, 295]` — today reads `[203.7, 134.2, 99.1]`, **`R/G = 1.5171`** (forehead `[1110, 210, 1150, 228]` reads `[200.7, 130.8, 99.3]`, `R/G = 1.5344`).
- **Measure**: `blotchRatio = (meanR / meanG)_blotch / (meanR / meanG)_clean`. Today's live `v1_film_base.png` reads **`1.3157`** (31.6% redder than adjacent clean cheek skin).
- **Bar (`STATED`, anchored to `F3` copy)**:
  - **At rest**: `blotchRatio <= 1.16` on both `film` and `rough` (matches `F3` neutral max single cheek `1.165`).
  - **At the laugh**: `blotchRatio <= 1.20` on both `film` and `rough` (matches `F3` laugh max single cheek `1.196`).

---

## 2. Fewest Lines of One Scratch Test (On Paper Only, 33 Lines, Not Typed) (`STATED`)

```js
import { createServer } from "vite";
import { launch } from "./tools/lib/browser.mjs";
import { PNG } from "pngjs";

const BLOTCH = [1105, 240, 1145, 260], CLEAN = [1105, 275, 1145, 295];
const BAR = { rest: 1.16, laugh: 1.20 };
const PEAK = JSON.stringify({ seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) });
const rg = (png, [x0, y0, x1, y1]) => {
  let r = 0, g = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * png.width + x) * 4; r += png.data[i]; g += png.data[i + 1];
  }
  return r / Math.max(g, 1);
};
const srv = await createServer({ logLevel: "warn", server: { port: 5214, strictPort: true, host: "127.0.0.1" } });
await srv.listen();
const { browser, context, close } = await launch({ width: 1280, height: 720 });
await context.close();
try {
  for (const tier of ["film", "rough"]) for (const pose of ["rest", "laugh"]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.route("**/audio/*/voice/*.json", (r) => r.fulfill({ status: 200, contentType: "application/json", body: PEAK }));
    await page.goto(`http://127.0.0.1:5214/?mode=capture&tier=${tier}&w=1280&h=720&preset=hand.before-draw&seed=1987&dart=0`);
    await page.waitForFunction(() => window.vrPoker?.ready);
    const dataUrl = await page.evaluate(async (p) => {
      const api = window.vrPoker; await api.ready; const w = api.state(); const m = w.men.Donnie;
      w.talk.speaking.length = 0; m.temper = 0; m.tells = [];
      if (p === "rest") { m.action = "idle"; m.lineId = null; w.tick = 1200; }
      else { m.action = "laugh"; m.variant = 0; m.actionSince = 1200; m.actionUntil = 1440; m.lineId = "F1.31"; m.lineSince = 1200; m.lineUntil = 1440; w.talk.speaking.push({ lineId: "F1.31", speaker: "Donnie", what: "cue", startTick: 1200, endTick: 1440, cutTick: null, momentId: null }); w.tick = 1260; }
      return api.still("room.v1");
    }, pose);
    const png = PNG.sync.read(Buffer.from(dataUrl.split(",")[1], "base64"));
    const ratio = +(rg(png, BLOTCH) / rg(png, CLEAN)).toFixed(4);
    console.log(tier, pose, "blotchRatio=", ratio, "bar<=", BAR[pose]);
    if (ratio > BAR[pose]) throw new Error(`${tier} ${pose} cheek blotch OUT: ${ratio} > ${BAR[pose]}`);
    await ctx.close();
  }
} finally { await close(); await srv.close(); }
```
