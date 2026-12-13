# B7765 Item 6 Paper — Test-of-Record Coverage (Cheek, Face at Rest, Neck) & Minimal Scratch Neck-Box Test (Scratch Only, No Start)

- **Timestamp (MT)**: `2026-12-13 12:03 PM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Paper only; zero starts, zero edits under `src/`, `config/`, `tests/`, or `pipeline/`; nothing named, offered, or laid; no bar MET (`STATED`).
- **Reads named first (`MEASURED`)**: `tests/world.donnie.forehead-r240.browser.test.ts:1–40, 210–224`, `tests/world.skin.grade.test.ts:1–45, 114–139`, `tests/world.donnie.neckstep.test.ts:46–66`, `tests/scene.donnie.mouth-tone.test.ts:24–48`, `tests/scene.donnie.mouth-neck.test.ts:296–334`, `tests/world.donnie.mouthbox.test.ts:1–33`.

---

## 1. Test-of-Record Coverage Today by File and Line (`MEASURED`)

| Area | Tests Touching It Today (File & Line) | What They Actually Check | What Reads None Today |
|---|---|---|---|
| **Cheek** | `tests/world.donnie.forehead-r240.browser.test.ts:21–24, 221` (`ck: [[355,330,440,410],[525,330,610,410]]` at `960x540`, live pixels on both tiers); `tests/world.skin.grade.test.ts:20, 31, 39, 114–128` (`donnie_chk` hardcoded `048b3f94` constants only, no live pixels) | `CK/FH >= 0.65` luminance ratio only (and hardcoded historical RGB) | **NONE** reads cheek blotch or cheek `R/G` hue on live pixels |
| **Face at rest** | `tests/world.donnie.forehead-r240.browser.test.ts:18–29, 214–222` (live pixels: `fhR240Pct <= 2.0%`, `MF/FH >= 0.80`, `CK/FH >= 0.65`); `tests/world.skin.grade.test.ts:19–20, 30–31, 38–39, 114–128` (hardcoded `048b3f94` constants); `tests/scene.donnie.mouth-tone.test.ts:31, 38–48` (unlit chin paint vs teeth); `tests/world.donnie.mouthbox.test.ts:33–201` (mouth/lip rows) | Forehead highlight clip share and relative `MF/FH`, `CK/FH` ratios | **NONE** reads absolute face-at-rest brightness or rest-vs-laugh dim drop on live pixels |
| **Bare neck** (`[1090, 315, 1126, 328]` at `1280x720`) | `tests/world.donnie.neckstep.test.ts:47–65` (static shader strings & `DONNIE_NECK_FILL_STRENGTH` bounds, 0 pixels); `tests/scene.donnie.mouth-neck.test.ts:296–334` (ray visibility of body neck through open mouth, 0 colour checks) | Shader string presence and open-mouth ray occlusion only | **NONE** reads bare neck pixel colour on either tier |

---

## 2. Fewest Lines of One Scratch Test Reading the Bare Neck Box (On Paper Only, 24 Lines) (`STATED`)

Reads `[1090, 315, 1126, 328]` on a `1280x720` `room.v1` still (`hand.before-draw`, `seed 1987`, `tick 33`) on `film` and `rough` against V1 target `[135.1, 74.2, 45.0]` (`+-10.0 / 255`). (Note: if ever promoted to a `.browser.test.ts` test of record, it would also need an entry in `BROWSER_TESTS` of `vite.config.ts`.)

```js
import { createServer } from "vite";
import { launch } from "./tools/lib/browser.mjs";
import { PNG } from "pngjs";

const V1 = [135.1, 74.2, 45.0], BOX = [1090, 315, 1126, 328];
const srv = await createServer({ logLevel: "warn", server: { port: 5210, strictPort: true, host: "127.0.0.1" } });
await srv.listen();
const { browser, context, close } = await launch({ width: 1280, height: 720 });
await context.close();
try {
  for (const tier of ["film", "rough"]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(`http://127.0.0.1:5210/?mode=capture&tier=${tier}&w=1280&h=720&preset=hand.before-draw&seed=1987`);
    await page.waitForFunction(() => window.vrPoker?.ready);
    await page.evaluate(() => window.vrPoker.ready);
    const png = PNG.sync.read(Buffer.from((await page.evaluate(() => window.vrPoker.still("room.v1"))).split(",")[1], "base64"));
    let s = [0, 0, 0], n = 0;
    for (let y = BOX[1]; y < BOX[3]; y++) for (let x = BOX[0]; x < BOX[2]; x++, n++) {
      const i = (y * png.width + x) * 4; s[0] += png.data[i]; s[1] += png.data[i + 1]; s[2] += png.data[i + 2];
    }
    const rgb = s.map((v) => +(v / n).toFixed(1));
    const maxAbs = Math.max(...rgb.map((v, i) => Math.abs(v - V1[i])));
    console.log(tier, rgb, "maxAbs=", maxAbs.toFixed(1));
    if (maxAbs > 10.0) throw new Error(`${tier} bare neck OUT: ${rgb}`);
    await ctx.close();
  }
} finally { await close(); await srv.close(); }
```
