// The lines of tools/reviewmenu.mjs, in the words of kit/09-QA-GAUNTLET.md, row 18: "The review menu | Every
// address parameter of `kit/05-ARCHITECTURE.md`, Modes, works with the example in `README.md`; a bad value is
// repaired with a console note | Test report". Pure: it reads the two papers and what the tool read from the
// page. PASS means the page, opened at the example, took the value.
export const PASS = "PASS";
export const FAIL = "FAIL";
const line = (state, name, words) => ({ state, name, words });

/** The parameters kit/05-ARCHITECTURE.md, Modes, names for the review menu, in its order. */
export const kitParameters = (kitText) => {
  const m = /The review menu is a set of address parameters[^:]*:(.*?)`README\.md` lists/.exec(String(kitText ?? "").replace(/\s+/g, " "));
  if (!m) return [];
  return [...m[1].replace(/\([^)]*\)/g, "").matchAll(/`([a-z]+)`/g)].map((x) => x[1]);
};

/** The rows of README.md's table of parameters: [{ name, example }], the example as written (`?name=value`). */
export const readmeExamples = (readmeText) => {
  const out = [];
  for (const row of String(readmeText ?? "").split("\n")) {
    const cells = row.split("|").map((c) => c.trim());
    if (cells.length < 5) continue;
    const name = /^`([a-z]+)`$/.exec(cells[1]);
    const example = /`(\?[^`]+)`/.exec(cells[3]);
    if (name && example) out.push({ name: name[1], example: example[1] });
  }
  return out;
};

/** The value an example gives its own parameter, or null. */
export const valueIn = (example, name) => new URLSearchParams(String(example).replace(/^\?/, "")).get(name);

/** The game's own repair note: { name, given, used } or null. */
export const repairOf = (text) => {
  const m = /^VR Poker: ([A-Za-z]+)=(.*) is not usable; using (.*)\.$/.exec(String(text ?? ""));
  return m ? { name: m[1], given: m[2], used: m[3] } : null;
};

const cardWord = (c) => `${c.rank}${c.suit}`;
const sorted = (cards) => (cards ?? []).map(cardWord).sort().join(" ");

/**
 * Did the page take the value? `read`: what the tool read from the page opened at the example:
 *   { failed, info: { tier, sceneTier, seed, preset, captions, diagnostic }, notes: [..."VR Poker:" console notes],
 *     errors, stats: { meter: { shown, text }, without: { shown }, note: { shown, text } }, cards: { wanted, held, tick }, line: { started, tick }, gag: { buys, inShop, ticks } }
 * Gives { ok, words }.
 */
export const took = (name, value, read) => {
  if (!read) return { ok: false, words: "the page was not opened at it" };
  if (read.failed) return { ok: false, words: `the page did not open: ${read.failed}` };
  const faults = [];
  let said = "";
  const info = read.info ?? {};
  if (name === "tier") {
    if (info.tier !== value) faults.push(`info().tier is "${info.tier}"`);
    else if (info.sceneTier !== null && info.sceneTier !== undefined && info.sceneTier !== value) faults.push(`the scene was built at "${info.sceneTier}"`);
    said = `info().tier is "${info.tier}"${info.sceneTier ? `, the scene built at "${info.sceneTier}"` : ""}`;
  } else if (name === "seed") {
    if (String(info.seed) !== String(value)) faults.push(`info().seed is ${info.seed}`);
    said = `info().seed is ${info.seed}`;
  } else if (name === "preset") {
    if (info.preset !== value) faults.push(`info().preset is "${info.preset}"`);
    said = `info().preset is "${info.preset}"`;
  } else if (name === "captions") {
    const want = !["0", "false", "off", "no"].includes(String(value).toLowerCase());
    if (info.captions !== want) faults.push(`info().captions is ${info.captions}`);
    said = `info().captions is ${info.captions}`;
  } else if (name === "view") {
    if (info.diagnostic !== value) faults.push(`info().diagnostic is "${info.diagnostic}"`);
    said = `info().diagnostic is "${info.diagnostic}"`;
  } else if (name === "stats") {
    // What a frame costs: the page's meter (src/ui/page/meter.ts, `copy.stats.line`) at once, and once seated
    // the note under the picture with the frame's draws, triangles and samples (src/main.ts).
    const s = read.stats ?? {};
    const meter = /[\d.]+ ms a frame, worst [\d.]+ ms, [\d.]+ frames a second, tier [a-z]+/.exec(String(s.meter?.text ?? ""));
    const cost = /^tick \d+, seed \d+, \d+ draws, \d+ triangles, \d+ samples$/m.exec(String(s.note?.text ?? ""));
    if (!s.meter?.shown) faults.push("the page's meter of what a frame costs is not shown");
    else if (!meter) faults.push(`the meter does not say what a frame costs: "${String(s.meter.text ?? "").slice(0, 80)}"`);
    if (!s.without) faults.push("the meter was not read on a page opened without stats");
    else if (s.without.shown) faults.push("the meter is shown without stats in the address too");
    if (!s.note?.shown) faults.push("once seated, the note under the picture is not shown");
    else if (!cost) faults.push("once seated, the note holds no line of the frame's draws, triangles and samples");
    said = `the page's meter is shown and says "${meter ? meter[0] : ""}" (not shown without it); after a real click on "Sit down" the note under the picture is shown and says "${cost ? cost[0] : ""}"`;
  } else if (name === "cards") {
    const c = read.cards;
    if (!c) faults.push("the hand was not played to the deal");
    else if (!c.held || c.held.length !== 5) faults.push(`no five cards were dealt to the player in ${c.ticks} ticks`);
    else if (sorted(c.held) !== sorted(c.wanted)) faults.push(`the player holds ${sorted(c.held)}, not ${sorted(c.wanted)}`);
    said = c ? `after a real click on "Sit down" the player was dealt ${sorted(c.held)} by tick ${c.tick}` : "";
  } else if (name === "line") {
    const l = read.line;
    if (!l) faults.push("the night was not started");
    else if (!l.started) faults.push(`world.talk.started does not hold ${value} after the first tick`);
    said = l ? `after a real click on "Sit down" world.talk.started holds ${value} from tick ${l.tick}` : "";
  } else if (name === "gag") {
    const g = read.gag;
    if (!g) faults.push("the night was not started");
    else if (!g.buys.length) faults.push(`the gag ${value} buys nothing: this tool reads a gag by the things it buys`);
    else {
      const missing = g.buys.filter((b) => !g.inShop.includes(b));
      if (missing.length) faults.push(`world.shop holds no order, serving or bought thing for ${missing.join(", ")} after ${g.ticks} ticks`);
    }
    said = g ? `after a real click on "Sit down" and ${g.ticks} ticks world.shop holds ${g.buys.join(", ")} (ordered, served or bought)` : "";
  } else {
    faults.push("this tool has no reading for this parameter");
  }
  const repairs = (read.notes ?? []).filter((n) => /^VR Poker: /.test(n));
  if (repairs.length) faults.push(`the page printed a note: ${repairs[0]}`);
  if (read.errors?.length) faults.push(`${read.errors.length} page errors: ${read.errors[0]}`);
  return { ok: faults.length === 0, words: faults.length ? faults.join("; ") : `${said}; no note of a repair, no page error` };
};

/** A bad value: the console note is the game's own, names this value, and the page uses what the note says. */
export const repaired = (bad, read) => {
  if (!read) return { ok: false, words: "the page was not opened at it" };
  if (read.failed) return { ok: false, words: `the page did not open: ${read.failed}` };
  const notes = (read.notes ?? []).map(repairOf).filter(Boolean);
  const note = notes.find((n) => n.name === bad.name && n.given === bad.given);
  if (!note) return { ok: false, words: `no console note names ${bad.name}=${bad.given}; the console's notes: ${(read.notes ?? []).join(" | ") || "none"}` };
  const faults = [];
  if (note.used === bad.given) faults.push("the note says it uses the bad value itself");
  const used = read.used;
  if (String(used) !== note.used) faults.push(`the note says it uses ${note.used}, the page uses ${used}`);
  if (read.errors?.length) faults.push(`${read.errors.length} page errors: ${read.errors[0]}`);
  return { ok: faults.length === 0, words: faults.length ? faults.join("; ") : `the console (a warning) says "VR Poker: ${note.name}=${note.given} is not usable; using ${note.used}." and the page uses ${used}; no page error` };
};

/**
 * `r`: { kit: [names], readme: [{ name, example }], reads: { <name>: read }, bad: [{ name, given, example, read }] }.
 */
export const reviewLines = (r) => {
  const out = [];
  if (r.failed) return [line(FAIL, "every address parameter works with the example in `README.md`", `the run failed: ${r.failed}`)];
  if (!r.kit?.length) out.push(line(FAIL, "every address parameter of `kit/05-ARCHITECTURE.md`, Modes", "the kit's sentence that lists the review menu's parameters was not found"));
  for (const name of r.kit ?? []) {
    const row = (r.readme ?? []).find((x) => x.name === name);
    const title = `\`${name}\` works with the example in \`README.md\``;
    if (!row) {
      out.push(line(FAIL, title, "README.md's table has no row with an example for it"));
      continue;
    }
    const value = valueIn(row.example, name);
    if (value === null) {
      out.push(line(FAIL, title, `the example \`${row.example}\` does not set ${name}`));
      continue;
    }
    const t = took(name, value, r.reads?.[name]);
    out.push(line(t.ok ? PASS : FAIL, `${title} (\`${row.example}\`)`, t.words));
  }
  const bad = r.bad ?? [];
  if (!bad.length) out.push(line(FAIL, "a bad value is repaired with a console note", "no bad value was tried"));
  for (const b of bad) {
    const t = repaired(b, b.read);
    out.push(line(t.ok ? PASS : FAIL, `a bad value is repaired with a console note (\`${b.example}\`)`, t.words));
  }
  return out;
};

export const lastLine = (lines) => {
  const fail = lines.filter((l) => l.state !== PASS).length;
  return fail === 0 ? `Review menu: PASS, ${lines.length} lines.` : `Review menu: FAIL, ${fail} of ${lines.length} lines not passed.`;
};
