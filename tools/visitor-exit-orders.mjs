// Opt-in, no Vitest discovery. From a clean checkout, npm run build, then:
// node --import tsx tools/visitor-exit-orders.mjs
// npm run build:embedded, then:
// node --import tsx tools/visitor-exit-orders.mjs --embedded unpaid reach slide
// Select individual cases by name. Each uses a separate local browser, no direct
// shop/game presses. All ticks are observed state ticks (input ticks are one earlier).
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const load = (path) => import(pathToFileURL(resolve(path)).href);
const { serveDirs } = await load("tools/lib/frozen.mjs");
const { launch } = await load("tools/lib/browser.mjs");
const { distOfTree, STAMP_NAME } = await load("tools/lib/diststamp.mjs");
const { root, at } = await load("tools/lib/paths.mjs");
const { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } = await load("src/shop/touch.ts");
const { getHouseCardLayout } = await load("src/shop/card.ts");
const { config } = await load("src/core/config.ts");
const { moneyOf, dollarsWorth } = await load("src/scenes/table/money.ts");
const { drawnOnMove } = await load("src/scenes/table/onmove.ts");

const args = process.argv.slice(2);
const embedded = args.includes("--embedded");
const folder = embedded ? at("out", "work", "embedded") : root;
const distDir = resolve(folder, embedded ? "site" : "dist");
function checkedStamp() {
  const result = distOfTree({ root, distDir, stampPath: resolve(folder, STAMP_NAME), embedded });
  assert.ok(result.ok, result.why);
  assert.equal(result.tree.changes, "", "Requires clean checkout and matching clean build");
  assert.ok(result.stamp.lobbyStill, "Requires complete build with lobby");
  return result.stamp;
}
const stamp = checkedStamp();
console.log("build", JSON.stringify(stamp));
// Seed 5: the opening ante waits on You. The second lighter is in the queue
// behind a completed purchase. L begins before withdrawal; check the actual
// state on the last tick before Leave, never infer the phase from time alone.
const cases = { none: [0, 4950], baseline: [1, 4950], unpaid: [2, 4450], reach: [2, 4840], slide: [2, 4950] };
const names = args.filter((x) => x !== "--embedded");
if (!names.length) names.push(...Object.keys(cases));
for (const name of names) assert.ok(Object.hasOwn(cases, name), "Unknown case " + name);

function verifyPile(label, boundary, balance, night) {
  assert.ok(boundary, "Missing " + label + " page transition");
  const { tick, things, bank, men, hands } = boundary;
  assert.equal(boundary.night, night);
  const pile = moneyOf(things, "You").filter((t) => t.where === "table" && t.heldBy === null);
  const visible = pile.filter((t) => !drawnOnMove({ tick, things, men, hands }, t, tick)?.hidden);
  const sum = (items) => items.reduce((n, t) => n + dollarsWorth(t), 0);
  console.log(label, JSON.stringify({ tick, night, bank, pile: sum(pile), visible: sum(visible) }));
  assert.deepEqual([bank, sum(pile), sum(visible)], [balance, balance, balance], label);
}

async function visit(label, server) {
  const [count, start] = cases[label];
  const seed = 5;
  const pending = count === 2;
  const kept = Math.min(1, count);
  const balance = 200 - 10 * kept;
  const refund = label === "slide" || label === "reach" ? 10 : 0;
  const began = Date.now();
  const { page: p, close, consoleLines } = await launch({ width: 1280, height: 720, frameLimit: true });
  const step = (n, stop = "") => p.evaluate(([n, stop]) => window.go(n, stop), [n, stop]);
  const note = async (name, n = 0, stop = "") => {
    const row = await step(n, stop);
    console.log(name, JSON.stringify(row));
    return row;
  };
  const sit = async () => {
    await p.click("#sit");
    await p.waitForFunction(() => window.vrPoker.seated() && document.body.dataset.page === "seated");
    await p.evaluate(({ stackValue, rollValue }) => {
      const v = window.vrPoker;
      v.step(0);
      window.changes = [];
      window.events = [];
      window.last = "";
      window.exitPair = null;
      window.readExit = () => {
        const w = v.state(),
          s = w.shop,
          g = w.game,
          b = g.view;
        if (w.mode !== "live" || w.hands.autoplay) throw Error("Not human");
        const props = w.things.list.filter((t) => t.id.startsWith("bought.") || t.data?.uid?.startsWith?.("bought."));
        const cash = w.things.list
          .filter((t) => t.owner === "You" && t.where === "table" && t.data.spot === "pile")
          .reduce((a, t) => a + (t.kind === "stack" ? stackValue : t.kind === "roll" ? rollValue : 0), 0);
        return {
          tick: w.tick,
          night: b.nightNumber,
          bank: b.seats.You.dollars,
          cash,
          card: s.card.dollars,
          total: b.totalDollars,
          orders: s.orders.map((t) => t.uid),
          held: s.held.map((t) => t.uid),
          bought: s.bought.map((t) => t.uid),
          serve: s.serve ? [s.serve.uid, s.serve.phase] : null,
          priceDue: s.priceDue ?? null,
          spends: s.spends.length,
          owed: (w.things.owed ?? []).map((t) => [t.what, t.spent]),
          gone: s.gone.length,
          props: props.map((t) => [t.id, t.where]),
          grips: [w.hands.left.holds, w.hands.right.holds],
          watch: w.ui.watchUp,
          help: w.ui.helpOpen,
          reason: b.nightEndReason,
          over: g.over,
        };
      };
      window.go = (n, stop) => {
        let row = window.readExit();
        for (let j = 0; j < n; j++) {
          const w = v.step(1),
            g = w.game;
          const prev = row;
          row = window.readExit();
          const { tick, ...state } = row;
          const key = JSON.stringify(state);
          if (window.last !== key) {
            window.last = key;
            window.changes.push(row);
          }
          if (!prev.reason && row.reason) window.exitPair = [prev, row];
          for (const e of g.happenings)
            if (/money_spent|player_left|night_ended|refund|given_back/.test(e.kind)) window.events.push([tick, e]);
          if (
            g.over ||
            (stop === "decision" && g.pending?.actor === "You") ||
            (stop === "left" && row.reason) ||
            (stop === "paid" && row.held.length)
          )
            break;
        }
        return row;
      };
    }, config.game);
  };
  const move = async (what) => {
    const w = await p.evaluate(() => {
      const w = window.vrPoker.state();
      return {
        things: { list: w.things.list.filter((t) => t.kind === "house_card") },
        shop: { card: w.shop.card, cardOpen: w.shop.cardOpen },
        hands: { left: { holds: w.hands.left.holds }, right: { holds: w.hands.right.holds } },
      };
    });
    let point = w.things.list[0].p;
    if (what !== "house_card") {
      const layout = getHouseCardLayout(cardStateOfWorld(w), config);
      const region = layout.regions.find((r) => r.press === what);
      assert.ok(region, JSON.stringify(layout.regions.map((r) => r.press)));
      const [x, y, u, z] = region.uv;
      point = cardPointOfUv(cardPoseOfWorld(w), (x + u) / 2, (y + z) / 2);
    }
    const [x, y, hit] = await p.evaluate((pt) => {
      const [u, z] = window.vrPoker.mouseAt(pt),
        b = document.querySelector("#view").getBoundingClientRect();
      const x = b.left + ((1 + u) * b.width) / 2,
        y = b.top + ((1 - z) * b.height) / 2;
      return [x, y, document.elementFromPoint(x, y)?.id];
    }, point);
    console.log("pointer", what, Math.round(x), Math.round(y), hit);
    assert.equal(hit, "view");
    await p.mouse.move(x, y, { steps: 8 });
    await step(30);
  };
  const key = async (k, n) => {
    await p.keyboard.down(k);
    await step(3);
    await p.keyboard.up(k);
    return step(n);
  };
  const tap = async (what, stop = "") => {
    await move(what);
    await p.mouse.down();
    await step(8);
    await p.mouse.up();
    return note(what, stop ? 1600 : 90, stop);
  };

  const data = async () =>
    p.evaluate(
      (embedded) => ({
        events: window.events,
        changes: window.changes,
        pair: window.exitPair,
        writes: window.writes,
        memory: embedded ? null : JSON.parse(localStorage.getItem("vr-poker.memory")),
      }),
      embedded,
    );
  const transition = (state) => p.evaluate((name) => window.edges[name], state);
  const empty = (row, night) => {
    assert.equal(row.night, night);
    assert.deepEqual([row.bank, row.cash, row.card, row.total], [200, 200, 200, 800]);
    assert.deepEqual(
      [row.orders, row.held, row.bought, row.serve, row.priceDue, row.props, row.spends, row.gone],
      [[], [], [], null, null, [], 0, 0],
    );
  };
  try {
    p.setDefaultTimeout(120000);
    await p.addInitScript((embedded) => {
      window.writes = [];
      window.edges = {};
      // Read only at the page boundary, before the next animation frame.
      document.addEventListener(
        "DOMContentLoaded",
        () => {
          new MutationObserver(() => {
            const state = document.body.dataset.page;
            if (state !== "seated" && state !== "first") return;
            const w = window.vrPoker?.state?.();
            if (!w?.game?.view) return;
            const v = w.game.view;
            window.edges[state] = structuredClone({
              tick: w.tick,
              bank: v.seats.You.dollars,
              night: v.nightNumber,
              things: w.things,
              men: w.men,
              hands: w.hands,
            });
          }).observe(document.body, { attributes: true, attributeFilter: ["data-page"] });
        },
        { once: true },
      );
      // Embedded has no browser storage; do not touch the storage API there.
      if (embedded) return;
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        set.call(this, k, v);
        if (k === "vr-poker.memory") window.writes.push(JSON.parse(v));
      };
    }, embedded);
    const ready = async () => {
      await p.waitForFunction(() => window.vrPoker?.ready);
      await p.evaluate(() => window.vrPoker.ready);
    };
    await p.goto(server.address + "?seed=" + seed);
    await ready();
    await sit();
    verifyPile("initial-seat", await transition("seated"), 200, 1);
    await note("decision", 8000, "decision");
    if (count) {
      await move("house_card");
      await p.mouse.down();
      await step(90);
      await key("f", 60);
      await key("Tab", 10);
      await p.mouse.up();
      await note("reading", 30);
      await tap("shop.tile:lighter");
      await tap("shop.buy", "paid");
      for (let i = 1; i < count; i++) {
        await step(75);
        await tap("shop.buy");
      }
      await key("Tab", 1);
      await p.mouse.down();
      await step(3);
      await p.mouse.up();
      await note("free", 55);
    }
    await step(start < 4514 ? 40 : 115);
    await key("w", 60);
    await key("h", 90);
    const help = await note("help");
    assert.equal(help.help, true);
    assert.ok(help.tick <= start);
    await note("before-key", start - help.tick);
    await p.keyboard.down("l");
    await note("leaving", 87);
    await note("exit", 220, "left");
    await p.keyboard.up("l");

    const end = await note("end", 2400);
    assert.equal(end.reason, "left");
    assert.equal(end.over, true);
    await p.waitForFunction(() => !window.vrPoker.seated() && document.body.dataset.page === "first");
    const old = await data();
    const [before, after] = old.pair;
    console.log("events", JSON.stringify(old.events), "last-live", JSON.stringify(before));
    console.log("farewell", JSON.stringify(old.changes.filter((r) => r.tick >= after.tick)));
    assert.equal(old.writes.length, embedded ? 0 : 1);
    if (!embedded) {
      assert.equal(old.memory.nightsPlayed, 1);
      assert.deepEqual(old.memory, old.writes[0]);
    }
    if (label === "unpaid") {
      assert.deepEqual(before.orders, ["bought.2"]);
      assert.deepEqual(before.held, []);
      assert.equal(before.bank, 190);
      assert.equal(before.card, 180);
    }
    if (refund) {
      assert.deepEqual(before.serve, ["bought.2", label === "reach" ? "reaching_under" : "sliding"]);
      assert.deepEqual(before.held, ["bought.2"]);
      assert.equal(before.bank, 180);
      if (label === "slide") assert.ok(before.props.some(([id, place]) => id === "bought.2" && place === "air"));
    }
    const payments = old.events.filter(([, e]) => e.kind === "money_spent");
    assert.deepEqual(
      payments.map(([, e]) => [e.what, e.dollars]),
      Array.from({ length: kept + refund / 10 }, () => ["lighter", 10]),
    );
    // Exit event and end-of-night summary describe the same refund, not two credits.
    for (const kind of ["player_left", "night_ended"]) {
      const events = old.events.filter(([, e]) => e.kind === kind);
      assert.equal(events.length, 1);
      assert.equal(events[0][1].givenBack ?? 0, refund);
    }
    for (const r of [after, ...old.changes.filter((r) => r.tick > after.tick)]) {
      assert.deepEqual([r.bank, r.card, r.total], [balance, balance, 800]);
      assert.deepEqual([r.orders, r.held, r.serve, r.priceDue, r.spends], [[], [], null, null, 0]);
      assert.deepEqual(r.bought, kept ? ["bought.1"] : []);
      if (r.tick > after.tick && pending) assert.ok(!r.props.some(([id, where]) => id === "bought.2" && where !== "away"));
    }
    assert.equal(end.cash, balance);
    const lobby = await transition("first");
    assert.equal(lobby.tick, end.tick);
    verifyPile("first-lobby", lobby, balance, 1);
    // A second Sit in the same document must start night 2 in both builds.
    await sit();
    verifyPile("same-page-seat", await transition("seated"), 200, 2);
    empty(await note("same-page"), 2);
    assert.equal((await step(6100 - (await step(0)).tick)).tick, 6100);
    const same = await data();
    for (const row of same.changes) empty(row, 2);
    assert.equal(same.events.length, 0);
    assert.deepEqual(same.writes, old.writes);
    assert.deepEqual(same.memory, old.memory);
    // Reload retains only standalone memory. Pass the former delivery tick.
    await p.reload();
    await ready();
    await sit();
    const night = embedded ? 1 : 2;
    verifyPile("reload-seat", await transition("seated"), 200, night);
    const fresh = await note("fresh");
    empty(fresh, night);
    const late = await note("late", 6100 - fresh.tick);
    assert.equal(late.tick, 6100);
    const next = await data();
    for (const row of next.changes) empty(row, night);
    assert.equal(next.events.length, 0);
    assert.equal(next.writes.length, 0);
    assert.deepEqual(next.memory, old.memory);
    assert.deepEqual(server.missing, []);
    assert.deepEqual(
      consoleLines.filter((l) => /^(pageerror|error):/.test(l)),
      [],
    );
    assert.deepEqual(checkedStamp(), stamp);
    console.log("PASS", label, Date.now() - began, "ms");
  } finally {
    console.log(
      "browser",
      JSON.stringify({ errors: consoleLines.filter((l) => /^(pageerror|error):/.test(l)), missing: server.missing }),
    );
    await close();
  }
}
const server = await serveDirs([distDir]);
try {
  for (const name of names) await visit(name, server);
} finally {
  await server.close();
}
