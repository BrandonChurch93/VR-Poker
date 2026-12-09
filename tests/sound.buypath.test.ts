// The buy path of a voice take (pipeline/sound/sound.mjs, `scene`), from the answer of the service to the cut
// files, with no call: kit/addenda/009, sections 3 and 5 ask that a take is heard by the speech-to-text tool and
// cut by its sound and the words heard as it comes back, with no hand between.
//
// Run here as a command with `--dry`, on a kept take: the answer handed in is the kept take's own answer and its
// own sound, so nothing is bought and no credential is read. Every path points at a folder of this test's own
// (`--dry-dir`), so the repo's ledger, records and takes are never written. The hearings are read from
// audio/records/words-heard.json (same sha256, same model), so the tool is not needed on the machine that tests.
import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// The dry folder is this run's own (the lead's mail B1214 (4), Dec 5, 2026): made under the system's temp folder
// with a unique name and removed at the end, so two runs of this file at the same time never write the same
// folder. Before, every run wrote out/work/sound/buypath, and a second run's `prepare` removed the first run's.
const dry = mkdtempSync(join(tmpdir(), "vr-poker-buypath-"));
afterAll(() => {
  rmSync(dry, { recursive: true, force: true });
});
const sha = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
const CUT_BY = "the sound, and the words heard (kit/addenda/009, section 3)";

// A kept scene of five rows whose kept cuts were made by the same rule (its take's record says `cutBy`), so the
// buy path must cut it in the same places. Its hearings are kept, so the tool is not needed here.
const SCENE = { piece: "debt", stem: "debt.take1", rows: ["D1.01", "D1.02", "D1.03", "D1.04", "D1.r01"] };
// A line voiced alone. Its whole take was never heard as a scene, so no hearing of it is kept: without the tool
// the path must stop and say so. The tool is hidden from the command here by SOUND_STT_PYTHON.
const LINE = { piece: "hand", stem: "A5.16.take1", rows: ["A5.16"] };

// The ledger the dry buy runs on is this test's own (the lead's Decision B168, Dec 2, 2026, 10:32 AM MT): the
// ledger as it stood before the first call of the buy menu's sounds (commit 472be066, 274 rows), kept beside this
// file. On the live ledger a take can be due its remake at any hour, and the guard of every paid call
// (pipeline/sound/lib/plan.mjs, `guard`) then rightly refuses every other buy, this dry one too. That rule stands;
// what this file asks (a take heard and cut as it comes back) does not hang on the hour the tests are run.
// If a row is ever put into the order before the scene `debt`, write this ledger again from the live one.
// Dec 8, 2026: the lead's B4285 (3) put the row table.fingertap into order 3, before the scene `debt`, and on this
// ledger the guard rightly refused the dry buy ("The order (elevenlabs.order): the next ..."). The live ledger's one
// row of table.fingertap (Dec 8, 2026, 6:02:21 PM MT) is added as this file's last line; nothing else of it moved.
const OWN_LEDGER = join(root, "tests/sound.buypath.ledger.csv");
/** The cells of a ledger line before its note: time, row, kind, model, amount, planned, charged, running total. */
const headOf = (line: string) => line.match(/^("[^"]*"|[^,]*)(,[^,]*){7},/)?.[0] ?? "";

/** A dry folder with this test's own ledger less this take's rows, and the answer file the service would have sent. */
const prepare = (key: string, stem: string) => {
  rmSync(dry, { recursive: true, force: true });
  mkdirSync(join(dry, "audio"), { recursive: true });
  const csv = readFileSync(OWN_LEDGER, "utf8").split("\n");
  writeFileSync(join(dry, "audio/LEDGER.csv"), csv.filter((l, i) => i === 0 || !l.includes(`,${key},voice,`)).join("\n"));
  copyFileSync(join(root, "audio/FORMAT.json"), join(dry, "audio/FORMAT.json"));
  const take = JSON.parse(readFileSync(join(root, `audio/voice/source/${stem}.json`), "utf8"));
  const wav = readFileSync(join(root, `audio/voice/source/${stem}.wav`));
  const at = wav.indexOf(Buffer.from("data")) + 8;
  const answer = join(dry, "answer.json");
  writeFileSync(answer, JSON.stringify({ ...take.answer, audio_base64: wav.subarray(at).toString("base64") }));
  return answer;
};

const buy = (piece: string, line: string | null, answer: string, env: Record<string, string> = {}) => {
  const args = ["pipeline/sound/sound.mjs", "scene", "--piece", piece, ...(line ? ["--line", line] : []), "--dry", answer, "--dry-dir", dry];
  const r = spawnSync("node", args, { cwd: root, encoding: "utf8", timeout: 120000, env: { ...process.env, ...env } });
  return { code: r.status, out: r.stdout ?? "", err: r.stderr ?? "" };
};

const repoState = () =>
  ["audio/LEDGER.csv", "audio/records/words-heard.json", "audio/records/WORDS-HEARD.md", "audio/records/talk.debt.md", "audio/voice/source/debt.take1.json", "audio/voice/cuts/D1.01.wav", "audio/voice/cuts/A5.16.wav"].map((f) => sha(join(root, f))).join(" ");

describe("a voice take through the buy path, with no call (kit/addenda/009, sections 3 and 5)", () => {
  let before = "";
  beforeAll(() => {
    before = repoState();
  });

  it("runs on a ledger of its own that is not made up: each of its rows stands in the live ledger, before the note", () => {
    const own = readFileSync(OWN_LEDGER, "utf8").split("\n").filter((l) => l !== "");
    const live = new Set(readFileSync(join(root, "audio/LEDGER.csv"), "utf8").split("\n").map(headOf));
    expect(own.length).toBe(276); // 275 until the row of table.fingertap (see above)
    expect(own[0]).toBe(readFileSync(join(root, "audio/LEDGER.csv"), "utf8").split("\n")[0]);
    for (const l of own.slice(1)) {
      expect(headOf(l), l.slice(0, 80)).not.toBe("");
      expect(live.has(headOf(l)), l.slice(0, 80)).toBe(true);
    }
    // It holds the scene's own rows, which `prepare` takes out before the dry buy.
    expect(own.some((l) => l.includes(`,${SCENE.piece},voice,`))).toBe(true);
  });

  it("the guard still refuses every other buy while a take is due its remake (the rule stands)", () => {
    // The same dry buy, on this test's ledger with one more row: a sound take that failed a machine check.
    const answer = prepare(SCENE.piece, SCENE.stem);
    const file = join(dry, "audio/LEDGER.csv");
    const rows = readFileSync(file, "utf8").split("\n").filter((l) => l !== "");
    const last = Number(rows[rows.length - 1].match(/^("[^"]*"|[^,]*)(,[^,]*){7},/)![0].split(",").slice(-2)[0]);
    rows.push(`"Dec 2, 2026, 10:13:36 AM MT",menu.pick,sound,eleven_text_to_sound_v3,1.5,17,17,${last + 17},0,piece 1 of 2; kept menu.pick.piece1.wav; check not passed: one sound, no hole`);
    writeFileSync(file, rows.join("\n") + "\n");
    const r = buy(SCENE.piece, null, answer);
    expect(r.code).not.toBe(0);
    expect(r.out + r.err).toContain("A take that failed a machine check is remade at once, once (kit/12-SOUND.md, section 4): menu.pick, take 1, is due its remake");
    expect(existsSync(join(dry, `audio/voice/cuts/${SCENE.rows[0]}.json`))).toBe(false);
  }, 150000);

  for (const t of [SCENE]) {
    const key = t.piece === "hand" ? t.rows[0] : t.piece;
    describe(`${key}, from the kept take ${t.stem}`, () => {
      let r = { code: null as number | null, out: "", err: "" };
      beforeAll(() => {
        const answer = prepare(key, t.stem);
        r = buy(t.piece, t.piece === "hand" ? t.rows[0] : null, answer);
      }, 150000);

      it("ends with no failed check and says what the two hearings found", () => {
        expect(r.err).toBe("");
        expect(r.code).toBe(0);
        expect(r.out).toMatch(/heard by speech-to-text \(STATED by a tool, kit\/addenda\/009, section 5\)/);
      });

      it("cuts every row where the kept cut stands, to the same bytes, with no hand", () => {
        for (const id of t.rows) {
          const made = JSON.parse(readFileSync(join(dry, `audio/voice/cuts/${id}.json`), "utf8"));
          const kept = JSON.parse(readFileSync(join(root, `audio/voice/cuts/${id}.json`), "utf8"));
          expect([id, made.scene.start, made.scene.end]).toEqual([id, kept.scene.start, kept.scene.end]);
          expect(sha(join(dry, `audio/voice/cuts/${id}.wav`))).toBe(sha(join(root, `audio/voice/cuts/${id}.wav`)));
        }
      });

      it("writes into the take's record that it was cut by the words heard, and what was heard", () => {
        const take = JSON.parse(readFileSync(join(dry, `audio/voice/source/${key}.take1.json`), "utf8"));
        expect(take.cutBy).toBe(CUT_BY);
        expect(Array.isArray(take.failedRows)).toBe(true);
        expect(take.wordsHeard.faults).toEqual([]);
        expect(typeof take.wordsHeard.model).toBe("string");
        expect(take.wordsHeard.scene.length).toBeGreaterThan(0);
      });

      it("writes a record that no longer says the speech-to-text check was not run", () => {
        const record = readFileSync(join(dry, `audio/records/talk.${key}.md`), "utf8");
        expect(record).not.toMatch(/not run/);
        expect(record).toMatch(/kit\/addenda\/009/);
      });

      it("writes the ledger row of the take in the dry folder only", () => {
        const rows = readFileSync(join(dry, "audio/LEDGER.csv"), "utf8").split("\n").filter((l) => l.includes(`,${key},voice,`));
        expect(rows.length).toBe(1);
        expect(existsSync(join(dry, "audio/records/words-heard.json"))).toBe(false);
        // The dry folder is no folder of the repo (B1214 (4)).
        expect(dry.startsWith(root)).toBe(false);
      });
    });
  }

  describe(`${LINE.rows[0]}, a line alone, on a machine without the speech-to-text tool`, () => {
    let r = { code: null as number | null, out: "", err: "" };
    beforeAll(() => {
      const answer = prepare(LINE.rows[0], LINE.stem);
      r = buy(LINE.piece, LINE.rows[0], answer, { SOUND_STT_PYTHON: join(dry, "no-such-python") });
    }, 150000);

    it("stops, says the take was not heard and how to set the tool up, and cuts nothing", () => {
      expect(r.code).toBe(3);
      expect(r.err).toMatch(/has not been heard by .* and the speech-to-text tool is not set up here/);
      expect(existsSync(join(dry, `audio/voice/cuts/${LINE.rows[0]}.wav`))).toBe(false);
    });

    it("has kept the take and the service's timing data before it stopped", () => {
      const take = JSON.parse(readFileSync(join(dry, `audio/voice/source/${LINE.rows[0]}.take1.json`), "utf8"));
      expect(take.failedRows).toBe(null);
      expect(Object.keys(take.answer).length).toBeGreaterThan(0);
      expect(existsSync(join(dry, `audio/voice/source/${LINE.rows[0]}.take1.wav`))).toBe(true);
    });
  });

  it("leaves the repo's ledger, records, takes and cuts as they were", () => {
    expect(repoState()).toBe(before);
  });

  it("refuses to buy, before any call, on a machine without the speech-to-text tool", () => {
    const src = readFileSync(join(root, "pipeline/sound/sound.mjs"), "utf8");
    const gate = src.indexOf("if (!dry && !toolThere()) fail(");
    const firstCall = src.indexOf('getJson("/v1/models")', gate);
    expect(gate).toBeGreaterThan(0);
    expect(firstCall).toBeGreaterThan(gate);
    expect(src.slice(gate, gate + 400)).toMatch(/Nothing was bought\./);
    // Between the start of the command and the gate no call is made.
    const start = src.lastIndexOf("const cmdScene", gate);
    expect(start).toBeGreaterThan(0);
    expect(src.slice(start, gate)).not.toMatch(/getJson\(|postJson\(|fetch\(/);
  });
});
