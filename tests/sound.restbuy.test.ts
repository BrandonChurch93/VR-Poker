// The command of the lines without a voice (pipeline/sound/sound.mjs, `scene --rest <unit>`; the ninth owner's
// brief, Job 3), with no call: what it refuses before any call, and its plan on paper. The guard's own rules are
// held in tests/sound.rest.test.ts. Nothing is bought here and no credential is read.
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { REST9, isRest9Row, rest9Charged, rest9ChargedB2638, restWalk } from "../pipeline/sound/lib/rest.mjs";
// @ts-expect-error a plain module with no types
import { restNow, restPlan } from "../pipeline/sound/restplan.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const run = (...args: string[]) => {
  const r = spawnSync("node", ["pipeline/sound/sound.mjs", "scene", ...args], { cwd: root, encoding: "utf8", timeout: 60000, env: { ...process.env, HTTPS_PROXY: "", https_proxy: "" } });
  return { code: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
};
const ledgerBytes = () => readFileSync(join(root, "audio/LEDGER.csv"), "utf8");

describe("scene --rest: the lines without a voice, before any call", () => {
  const now = restNow();
  type Row = { row_id: string; note: string };
  const mine = (key: string) => (now.ledger as Row[]).some((r) => isRest9Row(r) && r.row_id === key);
  const lastTotal = () => Math.max(...(now.ledger as { running_total: string }[]).map((r) => Number(r.running_total)).filter((n) => Number.isFinite(n)));
  const walk = restWalk(now.units.filter((u: { key: string }) => !mine(u.key)), REST9.ceiling, rest9Charged(now.ledger));

  it("both generation commands refuse spending before any service access or ledger write", () => {
    const before = ledgerBytes();
    const r = run("--rest", "no.such.unit");
    expect(r.code).toBe(7);
    expect(r.out).toContain("Paid generation is disabled for VR Poker.");
    const fx = spawnSync(process.execPath, ["pipeline/sound/sound.mjs", "buy", "--id", "no.such.sound"], {
      cwd: root, encoding: "utf8", timeout: 60000, env: { PATH: process.env.PATH }
    });
    expect(fx.status).toBe(7);
    expect(fx.stderr).toContain("Paid generation is disabled for VR Poker.");
    expect(ledgerBytes()).toBe(before);
  });

  it("a unit that is not among the lines without a voice is refused on paper too", () => {
    const r = run("--rest", "no.such.unit", "--plan");
    expect(r.code).toBe(7);
    expect(r.out).toContain('No unit "no.such.unit" among the lines without a voice');
  });

  it("--rest stands alone: no piece, no line, no note beside it", () => {
    for (const more of [["--piece", "hand"], ["--line", "A5.16"], ["--note"], ["--remake", "a wish"]]) {
      const r = run("--rest", "A1.01", ...more, "--plan");
      expect(r.code, more.join(" ")).toBe(7);
      expect(r.out).toContain("--rest <unit> stands alone");
    }
  });

  it("the plan on paper: the order's next unit is open, with its words, its credits and the ceiling; the one after it is closed", () => {
    if (!walk.buy.length) return; // the first pass is over: there is no next unit to show
    const before = ledgerBytes();
    const next = walk.buy[0];
    const r = run("--rest", next.key, "--plan");
    expect(r.out).toContain("No call is made by this command.");
    expect(r.out).toContain(`model ${now.config.elevenlabs.voiceModel}`);
    expect(r.out).toContain(`of the ceiling of ${REST9.ceiling}`);
    expect(r.out).toMatch(/the guard \([^)]*\): open: /);
    expect(r.code).toBe(0);
    for (const id of next.ids) expect(r.out).toContain(`    ${id} (`);
    if (walk.buy.length > 1) {
      const no = run("--rest", walk.buy[1].key, "--plan");
      expect(no.code).toBe(7);
      expect(no.out).toContain(`closed: the order's next unit is ${next.key}`);
    }
    expect(ledgerBytes()).toBe(before);
  });

  it("the plan's table counts what the ceiling still buys as the buyer's guard does: units never bought, from what is charged", () => {
    // Until Dec 5, 2026, 7:42 AM MT the table walked every unit from 0 credits and read as if the whole ceiling were still to come.
    const { text, out } = restPlan() as { text: string; out: { insideTheCeiling: { charged: number; chargedOnB2638: number; units: number; creditsToCome: number; endsAt: number }; boughtOnceNotKept: { units: string[] } } };
    const charged = rest9Charged(now.ledger);
    // The lead's ruling B2638, Dec 7, 2026, 10:25 AM MT (Brandon's word of 10:21 AM MST to finish the rest of the
    // audio): its takes are held by "no call that would carry the meter past 26,400" on the whole ledger, and not by
    // the job's ceiling. From 11:23 AM MT the job's charge with them stands over that ceiling (13,889 of 13,670).
    // The ceiling holds what it held, every charge of the job that is not a take of B2638; the whole ledger holds
    // his hard stop. The table says so in the same row.
    const later = rest9ChargedB2638(now.ledger);
    expect(later).toBeGreaterThan(0);
    expect(out.insideTheCeiling.chargedOnB2638).toBe(later);
    const toCome = walk.buy.reduce((t: number, u: { credits: number }) => t + u.credits, 0);
    expect(out.insideTheCeiling).toMatchObject({ charged, units: walk.buy.length, creditsToCome: toCome, endsAt: walk.credits });
    expect(out.insideTheCeiling.endsAt).toBe(charged + toCome);
    expect(out.insideTheCeiling.endsAt - later).toBeLessThanOrEqual(REST9.ceiling);
    expect(lastTotal()).toBeLessThanOrEqual(REST9.b2638.budget);
    expect(text).toContain(`| the first takes still to come under the ceiling of ${REST9.ceiling} (${charged} charged so far, ${later} of it by the takes of the lead's ruling B2638, which its hard stop at ${REST9.b2638.budget} on the whole ledger holds and this ceiling does not) | ${walk.buy.length} |`);
    expect(out.boughtOnceNotKept.units).toEqual(now.units.filter((u: { key: string }) => mine(u.key)).map((u: { key: string }) => u.key));
    for (const key of out.boughtOnceNotKept.units) expect(walk.buy.some((u: { key: string }) => u.key === key)).toBe(false);
  });

  it("no unit of the order is planned over the job's ceiling, and every unit inside it is on eleven_v4's limit of characters", () => {
    // The takes of the lead's ruling B2638 are counted apart (see the row above): his hard stop holds them.
    expect(walk.credits - rest9ChargedB2638(now.ledger)).toBeLessThanOrEqual(REST9.ceiling);
    expect(lastTotal()).toBeLessThanOrEqual(REST9.b2638.budget);
    for (const u of walk.buy) expect(u.characters).toBeLessThanOrEqual(now.config.elevenlabs.dialogueMaxCharacters);
    expect(now.config.elevenlabs.voiceModel).toBe("eleven_v4");
  });

  // The lead's mail B4173 (2), (3), Dec 8, 2026: "Your seven first strings stand as the strings to send, the second
  // strings as the takes again." "With it read, buy in your order, one take each, the hums last."
  it("--b4173 on paper: each row of the list is read with its first string under that ruling's guard, with --miss its second; a row off the list is refused; nothing is written", () => {
    const before = ledgerBytes();
    const file = JSON.parse(readFileSync(join(root, "pipeline/sound/rest/first.json"), "utf8")) as { aloneRule: { rows: string[] }; rows: { id: string; sentAs: string; again: string; onTheLeadsWord?: { strings: string[] } }[] };
    expect(file.aloneRule.rows.length).toBeGreaterThan(0);
    // A row of the list that has shipped is no line without a voice any more (the lead's B4202 (2), B4214 (A): F1.06,
    // F1.08, F1.16, F1.45, then F1.05): on paper it is refused as any unit off the plan is, and nothing more is read.
    const waits = (id: string) => (now.units as { key: string }[]).some((u) => u.key === id);
    for (const id of file.aloneRule.rows) {
      const row = file.rows.find((r) => r.id === id)!;
      const r = run("--rest", id, "--b4173", "--plan");
      if (!waits(id)) {
        expect(r.code, id).toBe(7);
        expect(r.out, id).toContain(`No unit "${id}" among the lines without a voice`);
        continue;
      }
      expect(r.out, id).toContain(`characters): "${row.sentAs}"`);
      expect(r.out, id).toMatch(/the guard \([^)]*\): (open: "[^"]*on B4173 \(3\) and \(4\), under the cap at 25999|closed: [^\n]*B4(173|155|117|243|638))/);
      expect([0, 7], id).toContain(r.code);
      const again = run("--rest", id, "--b4173", "--miss", "the wordless check named it stop-start", "--plan");
      // The lead's mail B4638 (3), Dec 8, 2026: a row that carries the lead's word for calls after its two is read,
      // once its two are in the ledger, with the next string of that word; before them, with its second as any row.
      const word = row.onTheLeadsWord?.strings ?? [];
      const read = /characters\): "([^"]*)"/.exec(again.out)?.[1];
      expect([row.again, ...word], `${id}: read with ${JSON.stringify(read)}`).toContain(read);
      if (word.length === 0) expect(again.out, id).toContain(`characters): "${row.again}"`);
      else if (read !== row.again) expect(again.out, id).toMatch(/the guard \([^)]*\): (open: "[^"]*on the lead's word \([^)]*B4638 \(3\)[^)]*\), under its stop at 25412|closed: [^\n]*B4(173|638))/);
      expect(run("--rest", id, "--b4173", "--miss", "--plan").out, id).toContain("needs its reason");
    }
    const off = run("--rest", "F1.26", "--b4173", "--plan");
    expect(off.code).toBe(7);
    expect(off.out).toContain("is not a row bought alone by the rule");
    const call = run("--rest", file.aloneRule.rows[0], "--b4173");
    expect(call.code).not.toBe(0);
    expect(call.out).toContain("Paid generation is disabled for VR Poker.");
    expect(ledgerBytes()).toBe(before);
  });
});
