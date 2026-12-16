// Rows 16 to 21's evidence for tools/lib/qa-rows.mjs, from the records of tools/pagestills.mjs ("A
// phone-width window; a browser without WebGL": "Two stills"), tools/keyboardpass.mjs ("The page by keyboard
// only": "Test report"), tools/reviewmenu.mjs ("The review menu": "Test report"), tools/modepass.mjs, tools/slownet.mjs
// and tools/comfort.mjs ("Comfort": "Frame runs of each"). Pure. A record counts only when it is of this commit. A red line fails the row; a whole
// record names its stills and takes the row's lack away. It never makes the row PASS: the row is run at the
// live address, and a build served from this machine is not that.
export const STILLS_LACK = "two stills: a phone-width window, a browser without WebGL";
export const KEYBOARD_LACK = "a report of every control reached and worked by keyboard only in a real browser";
export const REVIEW_LACK = "each README example opened in a browser, and a bad value's console note read there";
export const MODES_LACK = "stills of `probe` ending in text that can be copied and of the face viewer, stepped and smooth";
/** Row 19's stills: the probe's end, and each of the three men stepped and smooth. */
export const MODES_STILLS = 7;
export const SLOW_LACK = "a test with the network slowed, in a real browser";
/** Row 21's proof: "Frame runs of each" (tools/comfort.mjs). */
export const COMFORT_LACK = "frame runs of the fireball, the flare and the lamp, and a check on them that nothing moves the player or the horizon";
export const PAGE_ROWS = {
  16: { lack: STILLS_LACK, tool: "tools/pagestills.mjs", what: /row 16\b/ },
  17: { lack: KEYBOARD_LACK, tool: "tools/keyboardpass.mjs", what: /row 17\b/ },
  18: { lack: REVIEW_LACK, tool: "tools/reviewmenu.mjs", what: /row 18\b/ },
  // "`?mode=probe` and `?mode=face`": "Stills" (tools/modepass.mjs). A line of its record that was not measured
  // (a clipboard this browser would not give back) fails nothing and leaves the row's lack standing.
  19: { lack: MODES_LACK, tool: "tools/modepass.mjs", what: /row 19\b/ },
  // "Loading": "Test with the network slowed" (tools/slownet.mjs). The test takes the row's lack away; a line of
  // it that no tool measures (what is SEEN) fails nothing and stands as a lack in its own words.
  20: { lack: SLOW_LACK, tool: "tools/slownet.mjs", what: /row 20\b/ },
  // "Comfort": "Frame runs of each" (tools/comfort.mjs). The runs take the row's lack away; its line of a real
  // headset, which no tool measures, fails nothing and stands as a lack in its own words.
  21: { lack: COMFORT_LACK, tool: "tools/comfort.mjs", what: /row 21\b/ },
};

const sameCommit = (of, head) => {
  const a = String(of ?? "");
  const b = String(head ?? "");
  return a.length >= 7 && b.length >= 7 && (a.startsWith(b) || b.startsWith(a));
};

/** Which row a record is of: 16, 17, 18, 19, 20, 21 or 0. */
export const rowOf = (record) => Number(Object.keys(PAGE_ROWS).find((n) => PAGE_ROWS[n].what.test(String(record?.what ?? ""))) ?? 0);

/** `record`: the tool's record or null. Gives { lines, lacks, red }; a line that fails the row holds ": FAIL ". */
export const pageEvidence = (n, record, head, keptAt = "") => {
  const row = PAGE_ROWS[n];
  if (!row) return { lines: [], lacks: [], red: false };
  if (!record) return { lines: [], lacks: [row.lack], red: false };
  if (rowOf(record) !== Number(n) || !Array.isArray(record.lines)) return { lines: [`a record was given for row ${n}, but it is not one of ${row.tool}: not read`], lacks: [row.lack], red: false };
  if (!sameCommit(record.commit, head)) return { lines: [`a record of ${row.tool} of commit ${record.commit ?? "none"} was given: not of this commit, not read`], lacks: [row.lack], red: false };
  const lines = [];
  let red = false;
  let unmeasured = false;
  const open = [];
  for (const l of record.lines) {
    const pass = l.state === "PASS";
    const none = (Number(n) === 19 || Number(n) === 20 || Number(n) === 21) && l.state === "NOT MEASURED";
    if (none && (Number(n) === 20 || Number(n) === 21)) open.push(`${l.name} (not measured by ${row.tool})`);
    if (none) unmeasured = true;
    else if (!pass) red = true;
    lines.push(`${l.name}: ${pass ? "" : none ? "NOT MEASURED, " : "FAIL "}${l.words}`);
  }
  const stills = Number(n) === 16 ? (record.views ?? []).map((v) => v.still?.file).filter(Boolean) : (record.stills ?? []);
  const lacks = [];
  if (!record.lines.length || (Number(n) === 16 && stills.length < 2) || (Number(n) === 19 && (unmeasured || stills.length < MODES_STILLS))) lacks.push(row.lack);
  lacks.push(...open);
  lines.push(`${row.tool}, commit ${record.commit}; ${record.from ?? "the record does not say where the page came from"}${stills.length ? `; stills ${stills.join(", ")}` : ""}${record.liveAddress ? "" : "; not run at the live address"}${keptAt ? `; the record is kept at ${keptAt}, its stills beside it` : ""}`);
  return { lines, lacks, red };
};
