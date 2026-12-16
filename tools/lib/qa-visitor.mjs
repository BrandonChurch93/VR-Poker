// Row 3's evidence for tools/lib/qa-rows.mjs (kit/09-QA-GAUNTLET.md, "One whole hand by mouse hands": "ante,
// bet, discard, draw, bet, showdown, all by the mouse scheme; no keyboard-only action is needed"; evidence "A
// clip of one whole hand by mouse hands; `state()` before and after"), from the folder tools/visitor.mjs
// leaves: visitor.json, hand.mp4, state.before.json, state.after.json. Pure: the files are read by the caller.
// A record counts only when it is of this commit. A pass that was not played clean fails the row; a clean one
// names its files and takes the row's two lacks away. It never makes the row PASS: the row is run at the live
// address, and a build served from this machine is not the live address.
export const CLIP_LACK = "a clip of one whole hand by mouse hands";
export const STATE_LACK = "`state()` before and after, from the page";

const sameCommit = (of, head) => {
  const a = String(of ?? "");
  const b = String(head ?? "");
  return a.length >= 7 && b.length >= 7 && (a.startsWith(b) || b.startsWith(a));
};

/**
 * `record`: visitor.json, or null. `files`: { clip: { path, bytes } | null, before: the read state.before.json
 * or null, after: the read state.after.json or null, beforePath, afterPath }. `head`: this commit. Gives
 * { lines, lacks, red }: lines of evidence (a line that fails the row holds ": FAIL "), the lacks that still
 * stand, and whether a measure of this commit fails the row.
 */
export const visitorEvidence = (record, files = {}, head) => {
  const both = [CLIP_LACK, STATE_LACK];
  if (!record) return { lines: [], lacks: both, red: false };
  if (record.what !== "visitor") return { lines: ["a record was given for the visitor's pass, but it is not one of tools/visitor.mjs: not read"], lacks: both, red: false };
  if (!sameCommit(record.commit, head)) return { lines: [`a visitor record of commit ${record.commit ?? "none"} was given: not of this commit, not read`], lacks: both, red: false };
  const lines = [];
  const lacks = [];
  const where = /^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(String(record.asked ?? "")) ? "a build served from this machine, not the live address" : `the address ${record.asked}`;
  const clean = record.passed === true && record.whole === true;
  const red = !clean;
  const ticks = record.ticks ? `ticks ${record.ticks.from} to ${record.ticks.to}` : "ticks not recorded";
  const money = record.money ? `${record.money.before} dollars before and ${record.money.after} after` : "the money not recorded";
  const keys = Array.isArray(record.moveKeysPressed) ? (record.moveKeysPressed.length ? `keys that name a move outright were pressed: ${record.moveKeysPressed.join(", ")}` : "no key that names a move outright was pressed") : "the keys not recorded";
  lines.push(`one whole hand by mouse hands (tools/visitor.mjs, ${where}): ${clean ? "" : "FAIL "}${Array.isArray(record.played) && record.played.length ? record.played.join(", ") : "nothing played"}; ${ticks}; ${money}; ${keys}; ${Array.isArray(record.pageErrors) ? record.pageErrors.length : "UNKNOWN"} page errors${record.failed ? `; the pass stopped: ${record.failed}` : ""}`);
  // The clip: the record names it, and the file is there.
  const clip = record.clip && !record.clip.failed && files.clip && files.clip.bytes > 0 ? files.clip : null;
  if (clean && clip && record.clip.pictures > 1) lines.push(`a clip of that hand: ${clip.path} (${clip.bytes} bytes), ${record.clip.pictures} pictures of ${ticks}, no two nearer than ${record.clip.everyTicks} ticks, shown ${record.clip.picturesASecond} a second (a record of the pass, not a film); nobody has watched it`);
  else lacks.push(CLIP_LACK);
  // state() before and after: both files hold a state with a tick, and the later is the later.
  const tickOf = (s) => (s && Number.isFinite(s.tick) ? s.tick : null);
  const a = tickOf(files.before);
  const b = tickOf(files.after);
  if (clean && a !== null && b !== null && b > a) lines.push(`\`state()\` before and after, from the page: ${files.beforePath} (tick ${a}) and ${files.afterPath} (tick ${b})`);
  else lacks.push(STATE_LACK);
  return { lines, lacks, red };
};
