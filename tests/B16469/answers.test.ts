// Probe the script's actions, never supply the answer. Real tick systems; mock device.
import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type InputSource, type SpokenLine } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardHands, type CardHandStep } from "../../src/shop/cardhands";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { SHOP_GAGS } from "../../src/shop/gags";
import { LINE, MOMENT, SHOP_EVENTS } from "../../src/talk/data";
import { createSound } from "../../src/sound";
import type { Manifest } from "../../src/sound/manifest";
import { FakeAudio, FakeBuffer, fakeSite, settle } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";

const rows = SHOP_EVENTS.filter(e => /^(buy|use)\./.test(e.event));
const hz = config.clock.tickHz;

// Warm only this bank. A second player reads the real, unfiltered world log.
// Ogg granules give buffer identity/duration, not PCM or proof of audibility.
async function monitor() {
  const m: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const ids = [...new Set(rows.flatMap(e => e.moment ? MOMENT.get(e.moment)!.entries.map(r => r.id) : []))];
  const items = Object.fromEntries(ids.map(id => [id, m.items[id]]));
  const files: Record<string, ArrayBuffer | string> = {
    "audio/manifest.json": JSON.stringify({ ...m, items }),
  };
  for (const file of [m.sets.first!.probe, ...ids.flatMap(id => items[id].pieces.map(p => p.file))]) {
    const url = "audio/opus/" + file + ".ogg";
    files[url] = Uint8Array.from(readFileSync("public/" + url)).buffer;
  }
  const audio = new FakeAudio();
  const sound = createSound({
    makeAudio: () => audio, fetchBytes: fakeSite(files).fetchBytes,
    async decode(bytes) {
      const b = Buffer.from(bytes), h = b.indexOf("OpusHead"), e = b.lastIndexOf("OggS");
      if (h < 0 || e <= h) throw Error("missing Opus header or last page");
      return new FakeBuffer(b[h+9], Number(b.readBigUInt64LE(e+6)) - b.readUInt16LE(h+10), 48000, "opus");
    },
  });
  expect((await sound.prepare()).set).toBe("first");
  const { loader, player } = sound.parts();
  await loader!.idle();
  loader!.want(ids);
  await Promise.all(ids.flatMap(id => items[id].pieces.map((_, i) => loader!.demand(id, i))));
  await loader!.idle();
  expect(sound.sitDown()).toBe(true);
  await settle();
  const pieces = ids.flatMap(id => items[id].pieces.map((piece, take) =>
    ({ id, take, file: piece.file, buffer: loader!.buffer(id, take) })));
  expect(pieces.every(p => p.buffer)).toBe(true);
  return { audio, player: player!, pieces };
}

type Path = "gag" | "touch" | "held" | "hair" | "shared";
function walk(ear: Awaited<ReturnType<typeof monitor>>, target: typeof rows[number], path: Path = "gag") {
  const { event, moment } = target;
  const touch = path === "touch", control = path === "hair" || path === "shared";
  const n = startNight({ preset: "night.later",
    seed: 1987, mode: "live", captions: true, autoplay: !!SHOP_GAGS[event].autoplay,
    byHands: path !== "held",
    gag: control ? (path === "hair" ? "use.tonic.grow.sal" : "buy.firecrackers") :
      path === "gag" ? event : null });
  const { audio, player, pieces } = ear;
  const w = n.engine.world, shop = n.set.shop, seen = shop.dispatchedEvents();
  const join = n.set.talk.talk()!;
  if (touch) {
    const item = SHOP_ITEMS.find(i => "buy." + i.id === event)!;
    const steps: CardHandStep[] = [{ do: "wait", seconds: .5 }];
    const buttons = ["shop.card.pick", ...(item.category === "Buy it again" ? [] : ["shop.category:" + item.category]),
      "shop.tile:" + item.id, "shop.buy", "shop.back"];
    for (const press of buttons) steps.push({ do: "tap", hand: "right", press }, { do: "wait", seconds: .6 });
    steps.push({ do: "rest", hand: "right" });
    n.setSource(cardHands(steps, tablePort));
  }
  if (control) n.setSource({ name: "scripted", at(tick) {
    const frame = stillInputs(tick, config);
    if (tick === 2400) frame.presses.push("shop.buy:" + event.slice(4));
    return frame;
  } });
  if (path === "held") {
    const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
    let taking: number | undefined;
    const source: InputSource & { gripBlend: number } = { name: "scripted", gripBlend: 1, at(tick, world) {
      const deck = world.shop.bought.find(b => b.item === "boombox");
      if (deck && tick >= deck.tick + 120 && taking === undefined) {
        hands.add([{ do: "take", hand: "left", thing: deck.uid }]);
        taking = tick;
      }
      const frame = hands.at(tick, world);
      if (tick === 30) frame.presses.push("shop.buy:boombox");
      if (taking !== undefined && tick >= taking + 150)
        frame.hands.left.pinch = tick >= taking + 170 && tick < taking + 190 ? 1 : 0;
      return frame;
    } };
    n.setSource(source);
  }
  // Spy only on calls made by production. Do not drain, replace or re-order anything.
  const spy = vi.spyOn(join, "takeSaid");
  const lines: SpokenLine[] = [], taps: string[] = [];
  const caps = new Map<SpokenLine, Set<string>>();
  const played: { tick: number; id: string; take: number; file: string; route: boolean }[] = [];
  const physical = new Set<string>();
  let pendingAt: number | undefined;
  const limit = hz * (control ? 78 : path !== "gag" ? 50 : SHOP_GAGS[event].seconds + 18);
  while (w.tick < limit && !w.game.over) {
    const tick = w.tick, before = audio.starts.length;
    audio.advance(1 / hz);
    n.engine.step(1);
    player.sync(w);
    for (const s of audio.starts.slice(before)) {
      const p = pieces.find(p => p.buffer === s.buffer);
      if (p) played.push({ tick, id: p.id, take: p.take, file: p.file, route: s.reaches(audio.destination) });
    }
    if (touch) taps.push(...shop.cardTouch().presses.filter(p => !p.startsWith("shop.hover:")));
    lines.push(...w.talk.started);
    for (const c of w.ui.captions) {
      const l = lines.slice().reverse().find(l => l.lineId === c.lineId && l.speaker === c.speaker && l.endTick > tick);
      if (l) {
        if (!caps.has(l)) caps.set(l, new Set());
        caps.get(l)!.add(c.text.replace(/\s+/g, " ").trim());
      }
    }
    const hit = seen.find(d => d.event === event);
    if (!hit) continue;
    const at = hit.dispatchedTick;
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      const s = w.men[man];
      for (const a of s.replies?.waiting ?? []) if (a.event === event && a.cue === at)
        physical.add(man + ":waiting:" + a.id);
      const g = s.gesture;
      if (g?.event === event && g.cue === at) physical.add(man + ":gesture:" + g.id);
    }
    const pending = join.talk.shopMomentPending(event, at);
    if (pending) pendingAt ??= tick;
    const gag = shop.gag();
    if (hit.givenTick !== null && tick > at + 3 * hz && !pending &&
        (touch ? tick > 25 * hz : gag?.done === gag?.steps) &&
        (!event.startsWith("buy.") || !w.shop.orders.length)) break;
  }
  const said = spy.mock.results.flatMap(r => r.type === "return" ? r.value : []);
  spy.mockRestore();
  const hit = seen.find(d => d.event === event), at = hit?.dispatchedTick;
  const game = n.set.game.night()!.events;
  const notes = join.takeNotes().filter(a => a.moment === moment);
  const told = game.filter(e => e.kind === "thing_done" && e.name === event && e.happenedTick === at);
  const acts = said.filter(a => a.moment === moment && a.setOffTick === at && a.what !== "stop");
  const own = lines.filter(l => moment && l.momentId === moment && l.setOffTick === at);
  const answers = own.map(l => {
    const { lineId: id, startTick: t, speaker } = l;
    const a = acts.find(a => a.lineId === id && a.tick === t && a.speaker === speaker && a.what === l.what);
    const log = w.sound.events.filter(r => r.id === id && r.action === "play" && r.kind === "line" && r.tick === t);
    const src = played.filter(p => p.id === id && p.tick === t && p.take === log[0]?.take);
    const hook = game.find(e => e.kind === "line_said" && e.line.lineId === id && e.line.startTick === t);
    const caption = [...(caps.get(l) ?? [])].join(" ");
    const ok = a && !a.asked && !l.notLoaded && LINE.get(id)?.speaker === speaker &&
      MOMENT.get(moment!)!.entries.some(e => e.id === id) &&
      hook?.kind === "line_said" && hook.line.speaker === speaker && hook.line.why.endsWith(event) &&
      log.length === 1 && !log[0].silent && log[0].source === speaker + ".mouth" && log[0].gain > 0 &&
      src.length === 1 && src[0].route && (l.what === "line" ? !!caption && caption === LINE.get(id)?.text : !caption);
    return { id, t, speaker, what: l.what, caption, cut: l.cutTick, source: log[0]?.source,
      played: src, ok: !!ok, ...(!ok ? { log, hook, a } : {}) };
  });
  const heard = shop.heardByHands();
  const silent = !moment || control;
  const ok = hit && hit.moment === moment && hit.givenTick !== null && told.length === 1 &&
    told[0].tick === hit.givenTick && shop.refusedPresses().length === 0 &&
    (!touch || (taps.includes("shop.tile:" + event.slice(4)) && taps.includes("shop.buy"))) &&
    (path !== "held" || heard.some(h => h.tick === at && h.what === "boombox.play")) &&
    (path !== "hair" || played.some(p => p.id === "G5.13" && p.tick < at!)) &&
    (path !== "shared" || played.filter(p => p.id === "G4.15").length === 1 && played.some(p => p.id === "G4.15" && p.tick < at!)) &&
    !join.talk.shopMomentPending(event, at!) &&
    (!silent ? pendingAt === hit.givenTick && answers.length && answers.every(a => a.ok) &&
      MOMENT.get(moment!)!.entries.every(e => answers.some(a => a.id === e.id)) &&
      acts.filter(a => a.what !== "act").length === answers.length :
      !answers.length && acts.every(a => a.what === "act"));
  const result = { event, path, taps, heard, hit, pendingAt, physical: [...physical], end: w.tick,
    delivered: w.shop.bought, refused: shop.refusedPresses(), notes,
    acts: acts.map(a => [a.what, a.lineId, a.tick, a.act]), answers, ok: !!ok,
    ...(!ok || control ? { seen, played } : {}) };
  console.log("TRACE69 " + JSON.stringify(result));
  return result;
}

it("follows real buy/use answers to captions and a routed source", async () => {
  console.log((await readTheList()).said);
  const ear = await monitor();
  const results = rows.filter(e => e.moment || e.event === "buy.flare").map(e => walk(ear, e));
  for (const i of SHOP_ITEMS) results.push(walk(ear, rows.find(e => e.event === "buy." + i.id)!, "touch"));
  results.push(walk(ear, rows.find(e => e.event === "use.boombox.play")!, "held"),
    walk(ear, rows.find(e => e.event === "buy.clippers")!, "hair"),
    walk(ear, rows.find(e => e.event === "buy.bottle_rocket")!, "shared"));
  expect(results.filter(r => !r.ok).map(r => r.path + ":" + r.event)).toEqual([]);
}, 540_000);
