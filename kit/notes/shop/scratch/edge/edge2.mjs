// Scratch print (B4556 (3)), second part: WHICH sheet of the hanging smoke, and whether the table's top cuts it.
import { openPage, pngOf } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { writeFileSync } from "node:fs";
const tier = process.argv[2] ?? "rough";
const SKIPS = ["", ...[0, 1, 2, 3, 4, 5, 6].map((i) => `shop.flare.haze.${i}`)];
for (const skip of SKIPS) {
  const { page, close } = await openPage({ width: 1360, height: 765, tier, seed: 1987, query: { preset: "gag.use.flare.strike" } });
  const out = await page.evaluate(async ({ skip }) => {
    globalThis.__flareSkip = skip;
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: "gag.use.flare.strike", seed: 1987 });
    await v.loadTake(t.text);
    let scene = window.vrPokerWorld.lights.group; while (scene.parent) scene = scene.parent;
    let lens = null;
    const was = scene.onBeforeRender;
    scene.onBeforeRender = function (...a) { if (!lens && a[2] && a[2].isPerspectiveCamera) lens = { inverse: Array.from(a[2].matrixWorldInverse.elements), projection: Array.from(a[2].projectionMatrix.elements), at: a[2].getWorldPosition(a[2].position.clone()).toArray() }; return was.apply(this, a); };
    const url = await v.still("eyes", 475);
    scene.onBeforeRender = was;
    let pieces = null;
    scene.traverse((o) => {
      if (o.name === "shop.flare.pieces" && o.isMesh) {
        const g = o.geometry, n = g.drawRange.count / 6, p = g.attributes.position, s = g.attributes.aSize, c = g.attributes.aColor, k = g.attributes.aKind;
        pieces = [];
        for (let i = 0; i < n; i++) pieces.push({ at: [p.getX(i * 4) + o.position.x, p.getY(i * 4) + o.position.y, p.getZ(i * 4) + o.position.z], size: s.getX(i * 4), rgba: [c.getX(i * 4), c.getY(i * 4), c.getZ(i * 4), c.getW(i * 4)], kind: [k.getX(i * 4), k.getY(i * 4), k.getZ(i * 4)] });
      }
    });
    return { url, lens, pieces, tip: window.vrPokerShop.flare().tip };
  }, { skip });
  const tag = skip === "" ? "h-all-in" : "no-haze" + skip.split(".").pop();
  writeFileSync(`/dev/shm/edge/${tier}.${tag}.png`, pngOf(out.url));
  if (skip === "") writeFileSync(`/dev/shm/edge/${tier}.pieces.json`, JSON.stringify({ lens: out.lens, pieces: out.pieces, tip: out.tip }));
  console.log(tier, tag, "pieces", out.pieces ? out.pieces.length : null);
  await close();
}
