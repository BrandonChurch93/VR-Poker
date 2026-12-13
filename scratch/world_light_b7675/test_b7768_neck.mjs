import { createServer } from "vite";
import { launch } from "../../tools/lib/browser.mjs";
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
