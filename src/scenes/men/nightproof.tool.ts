// Build-time evidence only. Reject incomplete playbacks both at import and
// when a later tool reads the checked-in counts. Missing per-night cells are
// zero, never missing men, discarded ticks or a second copy of the same run.
import { ACTIONS } from "../sal/puppet/actions";
import sal from "../sal/built/seconds.json";
import vince from "../vince/built/seconds.json";
import donnie from "../donnie/built/seconds.json";

export const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = typeof MEN[number];
const clips = { Sal: sal.steps, Vince: vince.steps, Donnie: donnie.steps };
type Kind = "drawn" | "actions";
type Counts = Record<Man, Record<string, number[]>>;
type Night = { preset: string; seed: number; ticks: number; over: true };
export type NightProof = { note: string; at: string; commit: string; nights: Night[]; drawn: Counts; actions: Counts };
const kinds = ["drawn", "actions"] as const;
const note = "MEASURED by src/scenes/men/drawnnight.tool.ts: for each whole night, the ticks on which each man's own drawAt drew each performance of his body's file (the three built men seated, rough files, the page's clock with the list read). Each list is in the order of `nights`. Made by the tool, not by hand.";

function check(ok: unknown, where: string): asserts ok {
  if (!ok) throw new Error(`Invalid night evidence: ${where}`);
}
const record = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === "object" && !Array.isArray(x);
const integer = (x: unknown, min = 1): x is number => typeof x === "number" && Number.isSafeInteger(x) && x >= min;
const numberFrom = (value: string, where: string, min = 1): number => {
  check(/^(0|[1-9]\d*)$/.test(value) && integer(Number(value), min), where);
  return Number(value);
};

export function checkReading(commit: unknown, at: unknown): void {
  check(typeof commit === "string" && /^[0-9a-f]{40}$/.test(commit), "give --commit as the full 40-hex revision");
  const m = typeof at === "string" && /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) ([1-9]|[12]\d|3[01]), ([1-9]\d{3}), ([1-9]|1[0-2]):[0-5]\d [AP]M MT$/.exec(at);
  check(m, 'give --at as "Dec 15, 2026, 2:40 AM MT"');
  const y = Number(m[3]), leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  check(Number(m[2]) <= days["Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ").indexOf(m[1])], "invalid calendar date");
}

export function checkStart(preset: unknown, seed: unknown, ticks: unknown): void {
  check(preset === "night.first" || preset === "night.later" || preset === "night.later-after-bust", "not a whole-night preset");
  check(integer(seed, 0) && seed <= 0xffffffff, "integer seed expected");
  check(integer(ticks), "positive integer ticks expected");
}

const checkKey = (kind: Kind, man: string, name: string): Man => {
  check(MEN.some(m => m === man), `unknown man ${man}`);
  const who = man as Man;
  check(Object.hasOwn(kind === "drawn" ? clips[who] : ACTIONS, name), `unknown ${kind} key for ${who}: ${name}`);
  return who;
};

export function readNightProof(raw: unknown, expectedCommit?: string): NightProof {
  check(record(raw) && typeof raw.note === "string" && raw.note.trim(), "missing description");
  checkReading(raw.commit, raw.at);
  if (expectedCommit !== undefined) check(raw.commit === expectedCommit, "replay is from another commit");
  const nights = raw.nights;
  check(Array.isArray(nights) && nights.length > 0, "no nights");
  const seen = new Set<string>();
  for (const n of nights) {
    check(record(n) && n.over === true, "incomplete night");
    checkStart(n.preset, n.seed, n.ticks);
    const key = `${n.preset}:${n.seed}`;
    check(!seen.has(key), `duplicate night ${key}`);
    seen.add(key);
  }
  for (const kind of kinds) {
    const rows = raw[kind];
    check(record(rows) && Object.keys(rows).length === MEN.length, `${kind} needs exactly three men`);
    for (const man of MEN) {
      const of = rows[man];
      check(record(of), `missing ${kind} for ${man}`);
      const totals = nights.map(() => 0);
      for (const [name, counts] of Object.entries(of)) {
        checkKey(kind, man, name);
        check(Array.isArray(counts) && counts.length === nights.length && counts.some(c => c > 0), `empty or incomplete ${name}`);
        for (let i = 0; i < nights.length; i++) {
          check(integer(counts[i], 0), `bad count for ${man} ${name} in night ${i + 1}`);
          totals[i] += counts[i];
        }
      }
      totals.forEach((total, i) => check(total === nights[i].ticks, `${man} ${kind} in night ${i + 1} totals ${total}, expected ${nights[i].ticks}`));
    }
  }
  return raw as NightProof;
}

export function mergeNights(logs: { file: string; text: string }[], commit: string, at: string): NightProof {
  const empty = (): Counts => ({ Sal: {}, Vince: {}, Donnie: {} });
  const out: NightProof = { note, commit, at, nights: [], drawn: empty(), actions: empty() };
  for (const [index, { file, text }] of logs.entries()) {
    let header = false;
    for (const [i, line] of text.split(/\r?\n/).entries()) {
      if (!line.trim()) continue;
      const c = line.split("\t"), where = `${file}:${i + 1}`;
      if (c[0] === "NIGHT") {
        check(!header && c.length === 5 && c[4] === "true", `${where}: duplicate, malformed or incomplete NIGHT`);
        out.nights.push({ preset: c[1], seed: numberFrom(c[2], where, 0), ticks: numberFrom(c[3], where), over: true });
        header = true;
        continue;
      }
      check(header && c.length === 4 && (c[0] === "DRAWN" || c[0] === "ACTION"), `${where}: expected a NIGHT header followed by DRAWN or ACTION rows`);
      const kind = c[0] === "DRAWN" ? "drawn" : "actions";
      const man = checkKey(kind, c[1], c[2]);
      const cells = out[kind][man][c[2]] ??= Array(logs.length).fill(0);
      check(cells[index] === 0, `${where}: duplicate row`);
      cells[index] = numberFrom(c[3], where);
    }
    check(header, `${file}: no NIGHT line`);
  }
  for (const kind of kinds) for (const man of MEN) {
    const of = out[kind][man];
    out[kind][man] = Object.fromEntries(Object.keys(of).sort().map(k => [k, of[k]]));
  }
  return readNightProof(out);
}
