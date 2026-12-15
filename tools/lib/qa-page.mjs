// Rows 16, 17 and 18's evidence for tools/lib/qa-rows.mjs, from the records of tools/pagestills.mjs ("A
// phone-width window; a browser without WebGL": "Two stills"), tools/keyboardpass.mjs ("The page by keyboard
// only": "Test report") and tools/reviewmenu.mjs ("The review menu": "Test report"). Pure. A record counts only when it is of this commit. A red line fails the row; a whole
// record names its stills and takes the row's lack away. It never makes the row PASS: the row is run at the
// live address, and a build served from this machine is not that.
export const STILLS_LACK = "two stills: a phone-width window, a browser without WebGL";
export const KEYBOARD_LACK = "a report of every control reached and worked by keyboard only in a real browser";
export const REVIEW_LACK = "each README example opened in a browser, and a bad value's console note read there";
export const PAGE_ROWS = {
  16: { lack: STILLS_LACK, tool: "tools/pagestills.mjs", what: /row 16\b/ },
  17: { lack: KEYBOARD_LACK, tool: "tools/keyboardpass.mjs", what: /row 17\b/ },
  18: { lack: REVIEW_LACK, tool: "tools/reviewmenu.mjs", what: /row 18\b/ },
};

const sameCommit = (of, head) => {
  const a = String(of ?? "");
  const b = String(head ?? "");
  return a.length >= 7 && b.length >= 7 && (a.startsWith(b) || b.startsWith(a));
};

/** Which row a record is of: 16, 17, 18 or 0. */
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
  for (const l of record.lines) {
    const pass = l.state === "PASS";
    if (!pass) red = true;
    lines.push(`${l.name}: ${pass ? "" : "FAIL "}${l.words}`);
  }
  const stills = Number(n) === 16 ? (record.views ?? []).map((v) => v.still?.file).filter(Boolean) : (record.stills ?? []);
  const lacks = [];
  if (!record.lines.length || (Number(n) === 16 && stills.length < 2)) lacks.push(row.lack);
  lines.push(`${row.tool}, commit ${record.commit}; ${record.from ?? "the record does not say where the page came from"}${stills.length ? `; stills ${stills.join(", ")}` : ""}${record.liveAddress ? "" : "; not run at the live address"}${keptAt ? `; the record is kept at ${keptAt}, its stills beside it` : ""}`);
  return { lines, lacks, red };
};
