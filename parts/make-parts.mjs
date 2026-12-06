// Makes parts/PARTS.json, the parts register (kit/03-METHOD.md, The parts register; src/core/CONTRACT.md, F).
//   node parts/make-parts.mjs            make the list again: keeps every row already there, only adds
//   node parts/make-parts.mjs --check    fail if the file is not what the sources give today
//   node parts/make-parts.mjs --rehash   bring standInHash of the rows still `stand-in` up to date with their files
// A part is more than a model: every action of a man, every grip, every sound, every line's face
// performance and every bought thing's behaviour is a row. The rows come from the planner's data, so the
// list can be made again: config/showcase.json (units, hands, shop, acting), script/lines.json,
// script/moments.json, script/shop_events.json, sound/sounds.json, and the table of kit/03-METHOD.md
// (typed in below, group by group, because it is prose). Nothing is ever removed from the register.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(readFileSync(resolve(root, p), "utf8"));
const config = read("config/showcase.json");
const lines = read("script/lines.json");
const moments = read("script/moments.json").moments;
const shopEvents = read("script/shop_events.json").events;
const sounds = read("sound/sounds.json");
const file = resolve(root, "parts/PARTS.json");

const slug = (text) =>
  String(text)
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "");
const unitOfMan = { Sal: "sal", Vince: "vince", Donnie: "donnie" };
const men = Object.keys(unitOfMan);

/** The rows the sources give, in a fixed order: [id, unit, group, what, from]. */
const derive = () => {
  const rows = [];
  const add = (id, unit, group, what, from) => rows.push({ id, unit, group, what, from });
  const K3 = "kit/03-METHOD.md, the parts table";

  // Shared materials, the light and the smoke (unit sal: the look sample carries them).
  for (const m of ["clay", "cloth", "hair", "eyes"]) add(`sal.material.${m}`, "sal", "material", `The shared material: ${m}`, K3);
  for (const m of ["lamp light", "neon light", "smoke"]) add(`sal.light.${slug(m)}`, "sal", "light", `The ${m} (made on the look sample, then the room's)`, K3);

  // The three men: what each is made of, every action, every line's performance.
  const own = { Sal: ["cigar"], Vince: ["toothpick"], Donnie: [] };
  for (const man of men) {
    const u = unitOfMan[man];
    for (const p of ["body", "head", "face shapes", "clothes", "skeleton", "live face layer", ...own[man]]) add(`${u}.${slug(p)}`, u, "model", `${man}: ${p}`, `${K3}; kit/14-FACES.md`);
    const actions = [...config.acting.frequentActions, ...(man === config.game.dealer ? ["shuffle", "deal", "deal the draw", "call the ante", "push the pot"] : [])];
    for (const a of actions) add(`${u}.action.${slug(a)}`, u, "action", `${man}: ${a} (at least ${config.acting.actionVariantsMin} performances)`, "config acting.frequentActions; the dealer's steps of kit/02-SUBJECT.md");
    for (const a of ["idle at the table", "top up his money", "show his cards", "swap cards", "check", "his tell"]) add(`${u}.action.${slug(a)}`, u, "action", `${man}: ${a}`, "kit/02-SUBJECT.md, The game and How the men play");
  }
  // Every act a moment asks of a man, and every answer to a hand laid on him or a thing bought.
  for (const m of moments)
    for (const e of m.entries)
      if (e.act && unitOfMan[e.speaker]) add(`${unitOfMan[e.speaker]}.act.${e.id}`, unitOfMan[e.speaker], "action", `${e.speaker}, with ${e.id}: ${e.act}`, "script/moments.json, act");
  for (const e of shopEvents)
    for (const man of e.man ? [e.man] : [])
      if (unitOfMan[man]) add(`${unitOfMan[man]}.answer.${slug(e.event)}`, unitOfMan[man], "action", `${man} answers: ${e.when}`, "script/shop_events.json");
  // Every row of the script has a face performance (a wordless sound and a cue have a face and a body too).
  for (const l of lines) if (unitOfMan[l.speaker]) add(`${unitOfMan[l.speaker]}.performance.${l.id}`, unitOfMan[l.speaker], "performance", `${l.speaker}, ${l.kind} ${l.id}: the face and mouth`, "script/lines.json; kit/14-FACES.md, section 5");

  // The room.
  for (const p of ["walls", "floor", "door", "beads", "fan", "lamp", "lamp chain", "shelf", "crates", "kegs", "radio", "phone", "calendar", "dartboard", "neon sign", "light bake", "smoke in the room"])
    add(`room.${slug(p)}`, "room", "model", `The room: ${p}`, K3);

  // The table and what is on it and beside it.
  for (const p of ["table", "felt", "rail", "the line", "chairs", "side table", "side crate"]) add(`table.${slug(p)}`, "table", "model", `The table: ${p}`, K3);
  for (const p of ["cards", "banded stack", "roll", "whiskey glass", "whiskey bottle", "beer bottle", "ashtray", "lighter", "dice", "car keys", "peanut bowl", "peanut", "cigars", "cigar cutter", "matchbook", "bottle opener", "bottle caps", "liquid"])
    add(`table.thing.${slug(p)}`, "table", "thing", `Loose thing: ${p} (shape, weight, how it rests and falls)`, K3);
  for (const p of ["captions", "caption face pictures", "watch", "watch help", "ranking card"]) add(`table.words.${slug(p)}`, "table", "words", `Words in the world: ${p}`, K3);

  // The player's hands and every grip.
  for (const p of ["left hand", "right hand", "denim cuffs", "tracked hands", "controllers", "mouse hands", "scripted hands", "move reading"]) add(`hands.${slug(p)}`, "hands", "model", `The hands: ${p}`, K3);
  for (const g of [...config.hands.coreGrips, ...config.hands.genericGrips]) add(`hands.grip.${slug(g)}`, "hands", "grip", `Grip: ${g}`, "config hands.coreGrips and hands.genericGrips");

  // The buy menu: the card, and each thing's shape and behaviour.
  add("shop.house-card", "shop", "model", "The house card", K3);
  add("shop.buying", "shop", "behaviour", "Buying: the price leaves the player's money and the thing arrives", "kit/13-SHOP.md, section 4");
  for (const i of config.shop.items) {
    add(`shop.item.${slug(i.id)}`, "shop", "model", `${i.name}: the thing`, "config shop.items");
    add(`shop.behaviour.${slug(i.id)}`, "shop", "behaviour", `${i.name}: what it does and what the men do about it`, "config shop.items; kit/13-SHOP.md, section 5");
  }

  // Code with no unit.
  for (const p of ["rules of the game", "how Sal plays", "how Vince plays", "how Donnie plays", "talk engine", "engine and frame interface"]) add(`code.${slug(p)}`, "code", "code", `Code: ${p}`, K3);

  // The made-up player of a night played by name (src/core/standins/moves.ts): a row of its own (the lead's ruling B483, 3).
  add("code.made-up-player", "code", "code", "Code: the made-up player of a night played by name", "the lead's ruling B483 (3), Dec 5, 2026");

  // Sound: every sound, every music piece, every voice file, the mix.
  for (const s of sounds.sounds) add(`sound.${s.id}`, "sound", "sound", `Sound ${s.id}: ${s.when}`, "sound/sounds.json");
  for (const p of sounds.music.pieces) add(`sound.${p.id}`, "sound", "music", `Music: ${p.title}`, "sound/sounds.json, music");
  for (const l of lines) if (l.kind !== "cue") add(`sound.voice.${l.id}`, "sound", "voice", `Voice file of ${l.speaker}'s ${l.kind} ${l.id}`, "script/lines.json");
  add("sound.mix", "sound", "mix", "The mix: live placing and the offline mix of a take", K3);
  return rows;
};

const hashOf = (files) => {
  const h = createHash("sha256");
  for (const f of [...files].sort()) {
    h.update(f + "\n");
    if (existsSync(resolve(root, f))) h.update(readFileSync(resolve(root, f)));
  }
  return h.digest("hex");
};
const mountainTime = () =>
  new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date()) + " MT";

const flags = new Set(process.argv.slice(2));
const old = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { rows: [] };
const byId = new Map(old.rows.map((r) => [r.id, r]));
const derived = derive();
const seen = new Set();
for (const d of derived) {
  if (seen.has(d.id)) throw new Error(`Two parts with the id ${d.id}.`);
  seen.add(d.id);
}
const who = process.env.VRPOKER_AGENT || "unknown";
let added = 0;
const rows = old.rows.map((r) => ({ ...r }));
for (const d of derived) {
  if (byId.has(d.id)) continue;
  added++;
  rows.push({ ...d, state: "stand-in", files: [], standInHash: hashOf([]), history: [{ state: "stand-in", at: mountainTime(), by: who }] });
}
if (flags.has("--rehash")) for (const r of rows) if (r.state === "stand-in") r.standInHash = hashOf(r.files);

const count = (key) => rows.reduce((m, r) => ((m[r[key]] = (m[r[key]] ?? 0) + 1), m), {});
const out = {
  note: "The parts register. Made by parts/make-parts.mjs from the planner's data; a row's state, files and history are edited by hand (src/core/CONTRACT.md, section F). Nothing is ever removed.",
  made: flags.has("--check") || added === 0 ? (old.made ?? mountainTime()) : mountainTime(),
  counts: { rows: rows.length, byState: count("state"), byUnit: count("unit"), byGroup: count("group") },
  rows,
};
// One row a line, so a change to one part is one changed line.
const { rows: _, ...head } = out;
const text = JSON.stringify(head, null, 1).replace(/\n}$/, ',\n "rows": [\n' + rows.map((r) => "  " + JSON.stringify(r)).join(",\n") + "\n ]\n}\n");
if (flags.has("--check")) {
  const now = existsSync(file) ? readFileSync(file, "utf8") : "";
  if (now !== text) {
    console.error(`parts/PARTS.json is not what the sources give: ${added} rows to add. Run node parts/make-parts.mjs.`);
    process.exit(1);
  }
  console.log(`parts/PARTS.json is up to date: ${rows.length} parts, ${out.counts.byState["stand-in"] ?? 0} of them stand-ins.`);
} else {
  writeFileSync(file, text);
  console.log(`parts/PARTS.json: ${rows.length} parts (${added} added). By state: ${JSON.stringify(out.counts.byState)}. By unit: ${JSON.stringify(out.counts.byUnit)}.`);
}
