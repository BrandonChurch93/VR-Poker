// (B3787 (a): each change of a man's action is printed too, as `<man> action <name> <since>-<until>`, to find a sip.)
// far_ticks.mjs --seed 2 --preset night.open --to 12000 [--by 16]: B3677 (2), which ticks hold a spoken line of each man. One page (rough), no still:
// the world is stepped --by ticks at a time to --to and what the page says is spoken (talk.speaking) is read at each stop. Printed: each line once,
// with its speaker, kind, start and end tick; then for each man the first line of kind "line" and its middle tick.
import { openPage } from "../../tools/lib/page.mjs";
const argv = process.argv.slice(2); const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const seed = Number(flag("seed", "2")); const to = Number(flag("to", "12000")); const by = Number(flag("by", "16"));
const { page, close } = await openPage({ width: 320, height: 180, tier: "rough", seed, query: { preset: flag("preset", "night.open") } });
try {
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 }); await page.evaluate(() => window.vrPoker.ready);
  const lines = await page.evaluate(({ to, by }) => {
    const seen = new Map(); const last = {};
    while (window.vrPoker.state().tick < to) { window.vrPoker.step(by); const w = window.vrPoker.state();
      for (const [n, m] of Object.entries(w.men)) { const a = `${m.action}`; if (last[n] !== a) { last[n] = a; seen.set(`act:${n}@${w.tick}`, { lineId: a, speaker: n, what: "action", startTick: m.actionSince ?? w.tick, endTick: m.actionUntil ?? w.tick }); } }
      for (const l of w.talk.speaking) { const k = `${l.lineId}@${l.startTick}`; if (!seen.has(k)) seen.set(k, { lineId: l.lineId, speaker: l.speaker, what: l.what, startTick: l.startTick, endTick: l.endTick }); } }
    return [...seen.values()];
  }, { to, by });
  for (const l of lines) console.log(`${l.speaker} ${l.what} ${l.lineId} ${l.startTick}-${l.endTick}`);
  for (const m of ["Sal", "Vince", "Donnie"]) { const l = lines.find((x) => x.speaker === m && x.what === "line"); console.log(l ? `FIRST ${m}: ${l.lineId} ${l.startTick}-${l.endTick}, middle ${Math.round((l.startTick + l.endTick) / 2)}` : `FIRST ${m}: none to tick ${to}`); }
} finally { await close(); }
