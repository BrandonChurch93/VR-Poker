// The buy path of a voice take (pipeline/sound/sound.mjs, `scene`), from the answer of the service to the cut
// files, with no call: kit/addenda/009, sections 3 and 5 ask that a take is heard by the speech-to-text tool and
// cut by its sound and the words heard as it comes back, with no hand between.
//
// Run here as a command with `--dry`, on a kept take: the answer handed in is the kept take's own answer and its
// own sound, so nothing is bought and no credential is read. Every path points at a folder of this test's own
// (`--dry-dir`), so the repo's ledger, records and takes are never written. The hearings are read from
// audio/records/words-heard.json (same sha256, same model), so the tool is not needed on the machine that tests.
import { describe, expect, it, beforeAll } from "vitest";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dry = join(root, "out/work/sound/buypath");
const sha = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
const CUT_BY = "the sound, and the words heard (kit/addenda/009, section 3)";

// A kept scene of five rows whose kept cuts were made by the same rule (its take's record says `cutBy`), so the
// buy path must cut it in the same places. Its hearings are kept, so the tool is not needed here.
const SCENE = { piece: "debt", stem: "debt.take1", rows: ["D1.01", "D1.02", "D1.03", "D1.04", "D1.r01"] };
// A line voiced alone. Its whole take was never heard as a scene, so no hearing of it is kept: without the tool
// the path must stop and say so. The tool is hidden from the command here by SOUND_STT_PYTHON.
const LINE = { piece: "hand", stem: "A5.16.take1", rows: ["A5.16"] };

/** A dry folder with the ledger less this take's rows, and the answer file the service would have sent. */
const prepare = (key: string, stem: string) => {
  rmSync(dry, { recursive: true, force: true });
  mkdirSync(join(dry, "audio"), { recursive: true });
  const csv = readFileSync(join(root, "audio/LEDGER.csv"), "utf8").split("\n");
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
