// node tests/desktop-layout/reverse-tab.mjs
// Real keyboard traversal across two loopback origins. No focus() calls or
// synthetic events: the parent must actually get the next key, not the game.
import assert from "node:assert/strict";
import { createServer as http } from "node:http";
import { once } from "node:events";
import { createServer } from "vite";
import { launch } from "../../tools/lib/browser.mjs";
import { freePort } from "../../tools/lib/page.mjs";

const port = await freePort();
const origin = "http://127.0.0.1:" + port;
const site = await createServer({
  server: { host: "127.0.0.1", port, strictPort: true, hmr: false, watch: null },
  logLevel: "error", clearScreen: false,
});
const host = http((_req, res) => {
  res.setHeader("Content-Type", "text/html");
  res.end(`<!doctype html><body style="margin:0">
    <button id="before">Before table</button>
    <iframe name="game" style="display:block;border:0" width="1280" height="720"
      src="${origin}/?seed=17&tier=rough&w=384&h=216"></iframe>
    <button id="after">After table</button>`);
});
let session;
try {
  await site.listen();
  host.listen(0, "127.0.0.1");
  await once(host, "listening");
  const parent = "http://127.0.0.1:" + host.address().port;
  session = await launch({ width: 1280, height: 800, frameLimit: true });
  const { page } = session;
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/*", route => [parent, origin].includes(new URL(route.request().url()).origin)
    ? route.continue() : route.abort());
  await page.goto(parent);
  const game = page.frame({ name: "game" });
  await game.waitForFunction(() => !!window.vrPoker?.ready);
  await game.evaluate(async () => { await window.vrPoker.ready; window.vrPoker.step(0); });
  await game.waitForSelector("#sit:enabled");
  const key = name => page.keyboard.press(name);
  const focus = () => page.evaluate(() => document.activeElement.matches(":focus-visible")
    ? document.activeElement.id : null);
  await key("Tab");
  assert.equal(await focus(), "before");
  await key("Tab");
  assert.equal(await game.evaluate(() => document.activeElement.id), "sit");
  await key("Enter");
  await game.waitForFunction(() => window.vrPoker.seated() && document.body.dataset.page === "seated");
  const money = await game.evaluate(() => {
    const v = window.vrPoker;
    for (let i = 0; i < 400; i++) {
      const w = v.step(30);
      if (w.game.pending?.actor === "You" && w.game.pending.what === "ante") {
        const t = w.game.view;
        return [t.seats.You.stacks, t.potStacks];
      }
    }
    throw Error("No ante");
  });
  const step = n => game.evaluate(({ n, money }) => {
    let w;
    for (let i = 0; i < n; i++) {
      w = window.vrPoker.step(1);
      const t = w.game.view;
      if (w.game.pending?.actor !== "You" || w.game.pending.what !== "ante" ||
          t.seats.You.stacks !== money[0] || t.potStacks !== money[1] ||
          w.hands.moves.length || w.hands.left.holds || w.hands.right.holds)
        throw Error("Unexpected action at " + w.tick);
    }
    return { tick: w.tick, head: w.hands.head.p, left: w.hands.left.wrist.p, right: w.hands.right.wrist.p };
  }, { n, money });
  const box = await game.locator("#view").boundingBox();
  const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  const checkHand = async side => {
    const sweep = async x => {
      await page.mouse.move(box.x + x * box.width, box.y + 0.72 * box.height);
      return step(100);
    };
    const a = await sweep(0.42), b = await sweep(0.58);
    const travel = { left: dist(a.left, b.left), right: dist(a.right, b.right) };
    console.log("hover", b.tick, side, travel);
    assert.ok(travel[side] > 0.04 && travel[side === "left" ? "right" : "left"] < 0.01);
    return b;
  };
  await checkHand("right");
  await key("Tab");
  await checkHand("left");
  await key("q");
  const normal = await checkHand("right");
  await page.keyboard.down("e");
  const leaned = await step(100);
  assert.ok(dist(normal.head, leaned.head) > 0.05);
  await key("Shift+Tab");
  const outside = await focus();
  await page.keyboard.up("e");
  const back = await step(140);
  console.log("reverse", { outside, frame: await game.evaluate(() => document.hasFocus()),
    lean: dist(normal.head, leaned.head), afterBlur: dist(normal.head, back.head), money });
  assert.equal(outside, "before");
  assert.equal(await game.evaluate(() => document.hasFocus()), false);
  assert.ok(dist(normal.head, back.head) < 0.01);
  await key("Tab");
  assert.equal(await game.evaluate(() => document.hasFocus()), true);
  const returned = await checkHand("right");
  console.log("returned", returned.tick, "unchanged player/pot stacks", money);
  assert.deepEqual(errors, []);
} finally {
  await session?.close();
  host.close();
  await site.close();
}
