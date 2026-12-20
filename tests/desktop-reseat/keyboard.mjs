// Standalone (not Vitest): node tests/desktop-reseat/keyboard.mjs. Real desktop page, not a stage adapter.
// Like page.draw-recovery.mjs, use the public tick driver so a real keyboard press and
// WebGL loss fall between the same two ticks. No game state or input source is replaced.
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { createServer } from "vite";
import { launch, closeBrowser } from "../../tools/lib/browser.mjs";
import { freePort } from "../../tools/lib/page.mjs";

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
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  page.setDefaultTimeout(90_000);
  const key = name => page.keyboard.press(name);
  const read = () => page.evaluate(() => {
    const v = window.vrPoker, w = v.state(), t = w.game.view, you = t.seats.You;
    return {
      tick: w.tick, seated: v.seated(), page: document.body.dataset.page, hold: v.contextHold.state(),
      deal: {
        seed: w.seed, night: t.nightNumber, hand: t.handNumber, step: w.game.stepNumber,
        stage: t.stage, turn: t.turn, prompt: w.game.pending, pot: t.potStacks,
        stacks: Object.values(t.seats).map(s => s.stacks), folded: you.folded,
        cards: you.cards.map(c => c.rank + c.suit),
      },
    };
  });
  const sit = async () => {
    await page.click("#sit");
    await page.waitForFunction(() => window.vrPoker.seated() && document.body.dataset.page === "seated");
    await page.evaluate(() => {
      const canvas = document.getElementById("view");
      canvas.tabIndex = -1;
      canvas.focus();
    });
  };
  const prompt = async goal => {
    await page.evaluate(what => {
      const v = window.vrPoker;
      let w = v.step(0);
      const stop = w.tick + 8000;
      while (w.tick < stop && !(w.game.pending?.actor === "You" && w.game.pending.what === what))
        w = v.step(1);
    }, goal);
    assert.deepEqual((await read()).deal.prompt, { actor: "You", what: goal });
  };
  const begin = async () => {
    await page.goto(origin + "/?seed=17&w=640&h=360", { waitUntil: "load" });
    await page.waitForFunction(() => !!window.vrPoker?.ready);
    await page.evaluate(() => window.vrPoker.ready);
    await sit();
    await prompt("ante");
    await key("a");
    await prompt("turn");
    assert.equal((await read()).deal.cards.length, 5);
  };
  const draw = async () => {
    await key("b");
    await prompt("draw");
    await key("3");
  };
  const context = async lost => {
    const actual = await page.evaluate(async losing => {
      const canvas = document.getElementById("view"), gl = canvas.getContext("webgl2");
      const ext = window.lossControl ??= gl.getExtension("WEBGL_lose_context");
      const event = losing ? "webglcontextlost" : "webglcontextrestored";
      await new Promise(resolve => {
        canvas.addEventListener(event, () => resolve(), { once: true });
        if (losing) ext.loseContext(); else ext.restoreContext();
      });
      return gl.isContextLost();
    }, lost);
    assert.equal(actual, lost);
    assert.equal((await read()).hold.lost, lost);
  };
  const oneTick = () => page.evaluate(() => {
    const w = window.vrPoker.step(1);
    return { moves: w.hands.moves, swaps: w.game.happenings
      .filter(e => e.kind === "cards_swapped" && e.seat === "You").map(e => e.count) };
  });
  const expectDecision = async (name, before) => {
    const result = await oneTick(), after = await read();
    console.log(name, before.tick, result, after.deal.cards);
    const fold = before.deal.prompt.what === "turn";
    assert.deepEqual(result, {
      moves: [{ do: "cards_past_line", cards: fold ? [0, 1, 2, 3, 4] : [2] }],
      swaps: fold ? [] : [1],
    });
    if (fold) assert.equal(after.deal.folded, true);
    else assert.deepEqual(before.deal.cards.map((c, i) => c !== after.deal.cards[i]), [false, false, true, false, false]);
  };

  // A short loss keeps the sitting. X during loss cannot fold; a D already
  // submitted before a second short loss must still discard only the third card.
  await begin();
  const turn = await read();
  await context(true);
  await key("x");
  await context(false);
  assert.deepEqual(await oneTick(), { moves: [], swaps: [] });
  assert.deepEqual((await read()).deal, turn.deal);
  await draw();
  const marked = await read();
  await key("d");
  await context(true);
  await key("2");
  await context(false);
  assert.equal((await read()).tick, marked.tick);
  assert.equal((await read()).hold.ends, 0);
  await expectDecision("short loss D", marked);

  // Uninterrupted presses on the same seed must actually be effective.
  await begin();
  await draw();
  const normal = await read();
  await key("d");
  await expectDecision("uninterrupted D", normal);
  await prompt("turn");
  const bet = await read();
  await key("x");
  await expectDecision("uninterrupted X", bet);

  const ghosts = [];
  for (const action of ["x", "d"]) {
    await begin();
    if (action === "d") await draw();
    const before = await read();
    await key(action);
    await context(true);
    const held = await read();
    assert.equal(held.tick, before.tick);
    assert.equal(held.hold.waiting, true);
    assert.equal(held.hold.afterMs, 5000);
    // M45: expire the page's own hold as in page.contextlost.test.ts, without waiting on wall time.
    assert.equal(await page.evaluate(() => window.vrPoker.contextHold.fire()), true);
    await page.waitForFunction(() => !window.vrPoker.seated() && document.body.dataset.page === "first");
    const stood = await read();
    assert.equal(stood.hold.ends, 1);
    assert.equal(stood.tick, before.tick);
    assert.deepEqual(stood.deal, before.deal);
    await context(false);
    assert.equal((await read()).tick, before.tick);
    await sit();
    // stand() returned the live page to its frame clock. Let it advance by itself.
    await page.waitForFunction(tick => window.vrPoker.state().tick >= tick + 8, before.tick);
    const after = await read();
    console.log("expired", action, JSON.stringify({ before, after }));
    if (!isDeepStrictEqual(after.deal, before.deal)) {
      ghosts.push({ action, before: before.deal, after: after.deal });
      continue;
    }
    // A genuinely fresh command on exactly this decision is still allowed.
    await prompt(before.deal.prompt.what);
    if (process.env.RESEAT_SHOTS) {
      await page.screenshot({ path: process.env.RESEAT_SHOTS + "-" + action.toUpperCase() + ".jpg", type: "jpeg", quality: 75 });
    }
    if (action === "d") await key("3");
    await key(action);
    await expectDecision("fresh " + action, after);
    assert.deepEqual(await oneTick(), { moves: [], swaps: [] });
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(ghosts, [], "a prior sitting changed the hand without fresh input");
} finally {
  await closeBrowser(browser);
  await server.close();
}
