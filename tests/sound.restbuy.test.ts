// The command of the lines without a voice (pipeline/sound/sound.mjs, `scene --rest <unit>`; the ninth owner's
// brief, Job 3), with no call: what it refuses before any call, and its plan on paper. The guard's own rules are
// held in tests/sound.rest.test.ts. Nothing is bought here and no credential is read.
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { REST9, isRest9Row, rest9Charged, restWalk } from "../pipeline/sound/lib/rest.mjs";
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
  const walk = restWalk(now.units.filter((u: { key: string }) => !mine(u.key)), REST9.ceiling, rest9Charged(now.ledger));

  it("a real call is refused outside the saved credential's wrapper, and the ledger is not written", () => {
    const before = ledgerBytes();
    const r = run("--rest", "no.such.unit");
    expect(r.code).not.toBe(0);
    expect(r.out).toContain("Run it through the saved credential");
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
    const { text, out } = restPlan() as { text: string; out: { insideTheCeiling: { charged: number; units: number; creditsToCome: number; endsAt: number }; boughtOnceNotKept: { units: string[] } } };
    const charged = rest9Charged(now.ledger);
    const toCome = walk.buy.reduce((t: number, u: { credits: number }) => t + u.credits, 0);
    expect(out.insideTheCeiling).toMatchObject({ charged, units: walk.buy.length, creditsToCome: toCome, endsAt: walk.credits });
    expect(out.insideTheCeiling.endsAt).toBe(charged + toCome);
    expect(out.insideTheCeiling.endsAt).toBeLessThanOrEqual(REST9.ceiling);
    expect(text).toContain(`| the first takes still to come under the ceiling of ${REST9.ceiling} (${charged} charged so far) | ${walk.buy.length} |`);
    expect(out.boughtOnceNotKept.units).toEqual(now.units.filter((u: { key: string }) => mine(u.key)).map((u: { key: string }) => u.key));
    for (const key of out.boughtOnceNotKept.units) expect(walk.buy.some((u: { key: string }) => u.key === key)).toBe(false);
  });

  it("no unit of the order is planned over the job's ceiling, and every unit inside it is on eleven_v4's limit of characters", () => {
    expect(walk.credits).toBeLessThanOrEqual(REST9.ceiling);
    for (const u of walk.buy) expect(u.characters).toBeLessThanOrEqual(now.config.elevenlabs.dialogueMaxCharacters);
    expect(now.config.elevenlabs.voiceModel).toBe("eleven_v4");
  });
});
