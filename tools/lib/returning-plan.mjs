// WHAT A RETURNING VISITOR'S BROWSER HOLDS, AND WHAT THE NIGHT MUST THEN BE (kit/09-QA-GAUNTLET.md, "The product":
// the browser closed and opened again; the storage removed or broken). No browser here: tools/returning.mjs opens
// the real page once for each case and reads it; tests/tools.returning.test.ts checks these rules.
//
// kit/11-TALK.md, section 5: across nights the browser's own storage holds how many nights were played and whether
// the last ended bust. Missing or broken storage is a first night and never stops a visitor. The first thing said
// after sitting down is moment E1.m01 on a first night, E3.m01 on a later one, B12.m06 on the night after a bust.

const kept = (nightsPlayed, lastNightBust) => JSON.stringify({ version: 1, nightsPlayed, lastNightBust, heard: [] });

/** The cases, in the order they are run. `text`: what the storage holds under the game's key (null: nothing).
 *  `storage`: "plain", "refusing" (reading `localStorage` itself throws, as with storage turned off) or "throwing"
 *  (every read and write of it throws, as when it is full or forbidden). `night` and `moment`: what must be read. */
export const CASES = [
  { name: "first", what: "nothing kept: a first visit, or the storage removed", storage: "plain", text: null, night: 1, moment: "E1.m01" },
  { name: "second", what: "one night kept: the browser closed and opened again", storage: "plain", text: kept(1, false), night: 2, moment: "E3.m01" },
  { name: "after-bust", what: "one night kept, ended out of money", storage: "plain", text: kept(1, true), night: 2, moment: "B12.m06" },
  { name: "broken", what: "the kept text is not a memory", storage: "plain", text: "{not a memory", night: 1, moment: "E1.m01" },
  { name: "other-version", what: "a memory of another version", storage: "plain", text: JSON.stringify({ version: 99, nightsPlayed: 4, lastNightBust: false, heard: [] }), night: 1, moment: "E1.m01" },
  { name: "refusing", what: "the browser refuses the storage itself", storage: "refusing", text: null, night: 1, moment: "E1.m01" },
  { name: "throwing", what: "every read and write of the storage throws", storage: "throwing", text: null, night: 1, moment: "E1.m01" },
];
export const caseNamed = (name) => CASES.find((c) => c.name === name) ?? null;

/** The script a page runs before any of its own: it puts the case's storage in place. Text, for addInitScript. */
export const storageScript = (key, c) => {
  if (c.storage === "refusing") return `Object.defineProperty(window, "localStorage", { configurable: true, get() { throw new DOMException("The storage is refused.", "SecurityError"); } });`;
  if (c.storage === "throwing") return `for (const m of ["getItem", "setItem", "removeItem"]) Storage.prototype[m] = () => { throw new DOMException("The storage is refused.", "QuotaExceededError"); };`;
  return c.text === null
    ? `try { localStorage.removeItem(${JSON.stringify(key)}); } catch {}`
    : `try { localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(c.text)}); } catch {}`;
};

/** The faults of one case's reading: { seated, night, firstLine: { lineId, moment } | null, pageErrors: [] }. */
export const faultsOf = (c, read) => {
  const faults = [];
  if (!read.seated) faults.push(`${c.name}: "Sit down" did not seat the visitor`);
  if (read.night !== c.night) faults.push(`${c.name}: the night is number ${read.night}, not ${c.night}`);
  if (!read.firstLine) faults.push(`${c.name}: no line was said in the ticks read`);
  else if (read.firstLine.moment !== c.moment) faults.push(`${c.name}: the first line ${read.firstLine.lineId} is of moment ${read.firstLine.moment}, not ${c.moment}`);
  for (const e of read.pageErrors ?? []) faults.push(`${c.name}: the page threw: ${e}`);
  return faults;
};

/** The faults of the written half: a night played to its end in the page, the storage read, the page opened again.
 *  `wrote`: { over, text, before } and `again`: { night } | null. Nothing is a fault where the night did not end:
 *  that is NOT MEASURED, and the caller says so. */
export const writeFaults = (wrote, again) => {
  if (!wrote.over) return [];
  const faults = [];
  let m = null;
  try {
    m = JSON.parse(wrote.text ?? "");
  } catch {
    faults.push(`the night ended and the storage holds ${wrote.text === null ? "nothing" : "no memory"} under the game's key`);
  }
  if (m) {
    if (m.version !== 1) faults.push(`the kept memory is of version ${m.version}`);
    if (m.nightsPlayed !== wrote.before + 1) faults.push(`the kept memory counts ${m.nightsPlayed} nights after night ${wrote.before + 1} ended`);
    if (again && again.night !== m.nightsPlayed + 1) faults.push(`opened again, the night is number ${again.night}, not ${m.nightsPlayed + 1}`);
  }
  if (!again) faults.push("the page was not opened again");
  return faults;
};

/** The lines printed for one case. */
export const lineOf = (c, read, faults) =>
  `  ${faults.length ? "FAULT" : "as kit/11 section 5"}  ${c.name} (${c.what}): night ${read.night}, first line ${read.firstLine ? `${read.firstLine.lineId} of ${read.firstLine.moment} at tick ${read.firstLine.tick}` : "none"}, ${(read.pageErrors ?? []).length} page errors`;
