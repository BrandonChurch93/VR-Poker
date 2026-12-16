// npx tsx tools/lib/gate-plays.ts [--file FILMING.md] [--out FILE.json]
// "FILMING.md exists and every event it names plays from an address" (kit/07-QUALITY-BAR.md, Deliverable checks;
// kit/09-QA-GAUNTLET.md, The repo). Every address written in the file (a "?" and its parameters) is read by the
// page's own reader (src/core/address.ts, readAddress, with the lists src/main.ts hands it) and started by the
// game's own start (src/capture/worldtake.ts, startNight, the call the page makes), then stepped by ticks:
//   - a repaired value, or a note of the start, is a fail: the address does not name what the game has;
//   - line=: the line is in world.talk.started at the start tick and has its sound event;
//   - gag=: every press of the gag is taken, none refused, and the event it is named for is raised;
//   - cards=: the player's five cards are the five named, once a hand is dealt (the made-up player antes);
//   - any address: the night steps 120 ticks without an error.
// The sound's list is read first, as the page reads it before a night (src/sound/testing/listread.ts): a line
// then lasts its voice file's length, and the night an address starts is the page's, not one of silent lengths.
// No browser is opened: what src/main.ts does between the reader and the start is not in this measure, and no
// picture is drawn. It reads the game; it writes only its own record.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import config from "../../config/showcase.json";
import { readAddress, type Address } from "../../src/core/address";
import { allPresetNames, gamePresets, isGamePreset } from "../../src/capture/presets";
import { gameViewNames } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { readTheList } from "../../src/sound/testing/listread";
import { gagNames, SHOP_GAGS } from "../../src/shop/gags";
import { LINE } from "../../src/talk/data";

const arg = (name: string, fallback: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};
const root = resolve(import.meta.dirname, "..", "..");
const file = resolve(root, arg("file", "FILMING.md"));
const out = arg("out", "");

// The lists src/main.ts hands the reader (src/capture/api.ts: modeNames, stubModeNames, tierNames, diagnostics).
const cfg = config as unknown as { seed: number; clock: { tickHz: number }; formats: { preview: { width: number; height: number } }; captions: { on: boolean } };
const known = {
  modes: ["live", "autopilot", "capture", "probe", "face"] as never[],
  stubModes: [] as never[],
  tiers: ["rough", "preview", "film"] as never[],
  presets: allPresetNames(),
  views: ["none", "standins", "normals", "linear"],
  cameras: ["eyes", ...gameViewNames()],
  lines: [...LINE.keys()],
  gags: gagNames(),
  defaults: { mode: "live" as never, tier: "rough" as never, preset: "night.first", view: "none", camera: "eyes", seed: cfg.seed, width: cfg.formats.preview.width, height: cfg.formats.preview.height, captions: cfg.captions.on },
};
const KEYS = ["mode", "tier", "seed", "preset", "cards", "line", "gag", "captions", "stats", "view", "camera", "w", "h", "xr"];

/** Every address of the text: a "?" and one or more key=value joined by "&", the first key a parameter of the page. A key with no value is prose, not an address. */
export const addressesOf = (text: string): string[] => {
  const found = [...text.matchAll(/\?((?:[A-Za-z]+)=[A-Za-z0-9_.,%-]+(?:&[A-Za-z]+=[A-Za-z0-9_.,%-]+)*)/g)].map((m) => m[1]).filter((q) => KEYS.includes(q.split("=")[0]));
  return [...new Set(found)];
};

interface Row {
  address: string;
  ok: boolean;
  why: string[];
  played: string[];
  ticks: number;
}

const play = (search: string): Row => {
  const row: Row = { address: `?${search}`, ok: false, why: [], played: [], ticks: 0 };
  let a: Address;
  try {
    a = readAddress(`?${search}`, known);
  } catch (e) {
    row.why.push(`the reader threw: ${String(e)}`);
    return row;
  }
  for (const note of a.notes) if (!/is a stub in this phase/.test(note)) row.why.push(`the reader: ${note}`);
  if (!isGamePreset(a.preset)) {
    // A preset of the Phase 0 test scene holds no night: nothing of the game plays from it.
    if (a.line || a.gag || a.cards) row.why.push(`preset=${a.preset} is a preset of the test scene: no line, gag or cards plays from it`);
    row.played.push(`preset ${a.preset} (the test scene; not stepped here)`);
    row.ok = row.why.length === 0;
    return row;
  }
  try {
    const mode = (a.mode === ("face" as never) || a.mode === ("probe" as never) ? "live" : a.mode) as never;
    // cards=: the made-up player plays the visitor's moves, so that a hand is dealt with nobody at the mouse.
    const night = startNight({ preset: a.preset, seed: a.seed, mode, cards: a.cards, line: a.line, gag: a.gag, captions: a.captions, ...(a.cards ? { autoplay: true } : {}) });
    for (const note of night.notes) row.why.push(`the start: ${note}`);
    const world = () => night.engine.world;
    const start = night.startTick;
    row.played.push(`preset ${night.preset}, seed ${night.seed}`);
    // The gag of the address, or the preset's own (a preset named gag.* or shop.* carries one).
    const gagName = a.gag ?? gamePresets[night.preset]?.gag ?? null;
    const gag = gagName ? SHOP_GAGS[gagName] : null;
    const ticks = Math.max(120, gag ? gag.seconds * cfg.clock.tickHz : 0);
    let cardsSeen = !a.cards;
    const wanted = (a.cards ?? []).map((c) => `${c.rank}${c.suit}`).sort().join(" ");
    const cardLimit = 600 * cfg.clock.tickHz;
    let t = 0;
    for (; t < ticks || (!cardsSeen && t < cardLimit); t++) {
      night.engine.step(1);
      if (t === 0 && a.line) {
        const started = world().talk.started.some((l) => l.lineId === a.line && l.startTick === start);
        const sounded = world().sound.events.some((e) => e.kind === "line" && e.id === a.line && e.tick === start);
        if (!started) row.why.push(`line=${a.line} is not in world.talk.started at the start tick`);
        if (!sounded) row.why.push(`line=${a.line} has no sound event at the start tick`);
        if (started && sounded) row.played.push(`line ${a.line} said at tick ${start}`);
      }
      if (!cardsSeen) {
        const mine = world().game.view?.seats.You.cards ?? [];
        if (mine.length === 5) {
          const got = mine.map((c) => `${c.rank}${c.suit}`).sort().join(" ");
          cardsSeen = true;
          if (got === wanted) row.played.push(`cards ${wanted} dealt to the player by tick ${world().tick}`);
          else row.why.push(`cards: the player holds ${got}, not ${wanted}`);
        }
      }
    }
    row.ticks = t;
    if (!cardsSeen) row.why.push(`cards: no five cards dealt to the player in ${cardLimit} ticks`);
    if (gag && gagName) {
      const state = night.set.shop.gag();
      const refused = night.set.shop.refusedPresses();
      const raised = night.set.shop.dispatchedEvents().some((e) => e.event === gagName);
      if (!state || state.done !== gag.steps.length) row.why.push(`gag=${gagName}: ${state ? state.done : 0} of ${gag.steps.length} presses taken in ${ticks} ticks`);
      if (refused.length) row.why.push(`gag=${gagName}: ${refused.length} presses refused (${refused.map((r) => r.why).join("; ")})`);
      if (!raised) row.why.push(`gag=${gagName}: its event was not raised`);
      if (state && state.done === gag.steps.length && !refused.length && raised) row.played.push(`gag ${gagName}: ${gag.steps.length} presses taken, its event raised`);
    }
  } catch (e) {
    row.why.push(`the night threw: ${e instanceof Error ? e.message : String(e)}`);
  }
  row.ok = row.why.length === 0;
  return row;
};

const main = async (): Promise<void> => {
  const read = await readTheList();
  console.log(read.said);
  let text = "";
  try {
    text = readFileSync(file, "utf8");
  } catch {
    /* no file: no address */
  }
  const addresses = addressesOf(text);
  const rows = addresses.map(play);
  const record = { file, timed: read.timed, listRead: read.said, addresses: rows.length, played: rows.filter((r) => r.ok).length, rows };
  if (out) writeFileSync(resolve(root, out), JSON.stringify(record, null, 2) + "\n");
  for (const r of rows) console.log(`${r.ok ? "PLAYS" : "FAILS"}  ${r.address}: ${r.ok ? r.played.join("; ") : r.why.join("; ")}`);
  console.log(`Plays: ${record.played} of ${record.addresses} addresses of ${arg("file", "FILMING.md")} play.`);
  process.exitCode = rows.length > 0 && record.played === rows.length ? 0 : 1;
};

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) void main();
