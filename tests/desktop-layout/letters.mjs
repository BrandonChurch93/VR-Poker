// node tests/desktop-layout/letters.mjs
// The browser driver only types a US layout. Deliver the other layouts' DOM
// tuples to the real page listener; never write to the game or replace inputs.
import assert from "node:assert/strict";
import { createServer } from "vite";
import { launch } from "../../tools/lib/browser.mjs";
import { freePort } from "../../tools/lib/page.mjs";

const port = await freePort();
const origin = "http://127.0.0.1:" + port;
const server = await createServer({
  server: { host: "127.0.0.1", port, strictPort: true, hmr: false, watch: null },
  logLevel: "error", clearScreen: false,
});
let session;
try {
  await server.listen();
  session = await launch({ frameLimit: true });
  const { page } = session;
  const errors = [];
  page.on("pageerror", error => { errors.push(error.message); console.error(error.message); });
  await page.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  await page.goto(origin + "/?seed=17&w=640&h=360");
  await page.waitForFunction(() => !!window.vrPoker?.ready);
  await page.evaluate(() => window.vrPoker.ready);
  await page.click("#sit");
  await page.waitForFunction(() => window.vrPoker.seated() && document.body.dataset.page === "seated");
  const result = await page.evaluate(() => {
    const v = window.vrPoker;
    const canvas = document.querySelector("#view");
    canvas.tabIndex = -1;
    canvas.focus();
    const until = what => {
      let w = v.step(0);
      const end = w.tick + 8000;
      while (w.tick < end && !(w.game.pending?.actor === "You" && w.game.pending.what === what)) w = v.step(1);
      if (w.game.pending?.actor !== "You" || w.game.pending.what !== what) throw Error("Missing prompt: " + what);
    };
    const tap = (key, code, extra = {}) => {
      const target = document.activeElement;
      const event = type => new KeyboardEvent(type, { key, code, bubbles: true, cancelable: true, ...extra });
      const claimed = !target.dispatchEvent(event("keydown"));
      target.dispatchEvent(event("keyup"));
      const w = v.step(1);
      return { key, code, claimed, tick: w.tick, moves: w.hands.moves, stacks: w.game.view.seats.You.stacks, pot: w.game.view.potStacks };
    };
    until("ante");
    const before = v.state().game.view.seats.You.stacks;
    const ctrl = tap("a", "KeyQ", { ctrlKey: true });
    const repeat = tap("a", "KeyQ", { repeat: true });
    const ante = tap("a", "KeyQ");
    return { before, ctrl, repeat, ante };
  });
  console.log(JSON.stringify(result));
  assert.deepEqual(result.ctrl.moves, []);
  assert.deepEqual(result.repeat.moves, []);
  assert.deepEqual(result.ante.moves, [{ do: "push_stacks", stacks: 1 }]);
  assert.equal(result.ante.stacks, result.before - 1);
  assert.equal(result.ante.pot, result.repeat.pot + 1);
  const controls = await page.evaluate(() => {
    const tap = (key, code) => {
      const event = type => new KeyboardEvent(type, { key, code, bubbles: true, cancelable: true });
      const claimed = !document.activeElement.dispatchEvent(event("keydown"));
      document.activeElement.dispatchEvent(event("keyup"));
      return claimed;
    };
    return [tap("q", "KeyA"), tap("Tab", "Tab"), tap("й", "KeyQ"), tap(";", "Semicolon")];
  });
  assert.deepEqual(controls, [true, true, true, false]);
  console.log("Q, Tab, non-Latin fallback, punctuation", controls);
  assert.deepEqual(errors, []);
} finally {
  await session?.close();
  await server.close();
}
