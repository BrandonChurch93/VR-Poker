// Run alone: node tests/page.draw-recovery.mjs. Only DOM keys drive play.
import assert from "node:assert/strict";
import { createServer } from "vite";
import { launch, closeBrowser } from "../tools/lib/browser.mjs";
import { freePort } from "../tools/lib/page.mjs";

const port = await freePort();
const origin = "http://127.0.0.1:" + port;
const server = await createServer({
  server: { host: "127.0.0.1", port, strictPort: true, hmr: false, watch: null },
  logLevel: "error", clearScreen: false,
});
let browser;
try {
  await server.listen();
  const opened = await launch({ width: 1280, height: 720, frameLimit: true });
  browser = opened.browser;
  const page = opened.page;
  await page.route("**/*", r => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
  page.setDefaultTimeout(120000);
  page.on("pageerror", e => console.error("page error", e.message.slice(0, 240)));
  page.on("response", r => { if (r.status() >= 400) console.error(r.status(), r.url().slice(0, 160)); });
  const picture = async name => {
    if (!process.env.DRAW_SHOTS) return;
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    await page.screenshot({ path: process.env.DRAW_SHOTS + "-" + name + ".jpg", type: "jpeg", quality: 48 });
  };
  await page.goto(origin + "/?seed=2&w=640&h=360", { waitUntil: "load" });
  await page.waitForFunction(() => !!window.vrPoker?.ready);
  await page.evaluate(() => window.vrPoker.ready);
  await page.click("#sit");
  await page.waitForFunction(() => window.vrPoker.seated());
  await page.evaluate(() => {
    document.querySelector("#view").tabIndex = -1;
    document.querySelector("#view").focus();
    window.vrPoker.step(0);
  });
  const prompt = async what => {
    const state = await page.evaluate(goal => {
      const v = window.vrPoker;
      let w = v.state();
      const until = w.tick + 8000;
      while (w.tick < until && !(w.game.pending?.actor === "You" && w.game.pending.what === goal))
        w = v.step(10);
      return { tick: w.tick, prompt: w.game.pending, step: w.game.stepNumber, call: w.game.view.toCallStacks };
    }, what);
    console.log("prompt", JSON.stringify(state));
    assert.deepEqual(state.prompt, { actor: "You", what });
    return state;
  };
  await prompt("ante");
  await page.keyboard.press("a");
  assert.equal((await prompt("turn")).call, 0);
  await page.keyboard.press("k");
  const draw = await prompt("draw");
  await page.keyboard.press("1");
  await picture("draw");
  const context = async lose => {
    const state = await page.evaluate(async losing => {
      const canvas = document.querySelector("#view"), v = window.vrPoker;
      const gl = canvas.getContext("webgl2");
      const ext = window.drawLoss ??= gl.getExtension("WEBGL_lose_context");
      await new Promise(resolve => {
        canvas.addEventListener(losing ? "webglcontextlost" : "webglcontextrestored", resolve, { once: true });
        if (losing) ext.loseContext(); else ext.restoreContext();
      });
      const w = v.state();
      return { lost: v.contextHold.state().lost, gl: gl.isContextLost(), tick: w.tick,
        step: w.game.stepNumber, prompt: w.game.pending, seated: v.seated(), focus: document.activeElement.id };
    }, lose);
    console.log("context", JSON.stringify(state));
    assert.deepEqual(state, { lost: lose, gl: lose, tick: draw.tick, step: draw.step,
      prompt: draw.prompt, seated: true, focus: "view" });
  };
  await context(true);
  await page.keyboard.press("2");
  await context(false);
  await page.keyboard.press("d");
  const result = await page.evaluate(() => {
    const v = window.vrPoker;
    const w = v.step(1);
    return { tick: w.tick, moves: w.hands.moves, swaps: w.game.happenings.filter(e => e.kind === "cards_swapped" && e.seat === "You") };
  });
  console.log("DOM A K 1 [lost:2] D", JSON.stringify(result));
  await page.evaluate(() => window.vrPoker.step(50).tick);
  await picture("after");
  assert.deepEqual(result.moves, [{ do: "cards_past_line", cards: [0] }]);
  assert.deepEqual(result.swaps.map(e => e.count), [1]);
} finally {
  if (browser) await closeBrowser(browser);
  await server.close();
}
