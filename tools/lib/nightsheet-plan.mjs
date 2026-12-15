// The night sheet's own reckoning (tools/nightsheet.mjs), kept apart from the browser so it can be tested.
// kit/09-QA-GAUNTLET.md, row 22: "Inside the game only the captions, the help card with the name of the hand,
// and the house card show words that the game wrote; nothing hangs in the air; all three are read in the reading
// test of row 13"; its evidence: "A sheet of frames from a whole night". Pure: no file, no clock, no browser.

/** The most pictures tools/sheet.mjs takes on one sheet (MAX_PICTURES there). */
export const SHEET_MAX = 40;

/** The frames in sheets of at most `perSheet`, every frame once, in order. */
export const sheetsOf = (frames, perSheet = SHEET_MAX) => {
  if (!Number.isInteger(perSheet) || perSheet < 1 || perSheet > SHEET_MAX) throw new Error(`A sheet holds 1 to ${SHEET_MAX} pictures, not ${perSheet}.`);
  const sheets = [];
  for (let i = 0; i < frames.length; i += perSheet) sheets.push(frames.slice(i, i + perSheet));
  return sheets;
};

const count = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
// tools/sheet.mjs parts its labels with "|": a label never holds one.
const plain = (text) => String(text).replace(/\|/g, "/");

/** One frame's label: the tick, the hand, the stage, and the words the game's own state says it shows. */
export const labelOf = (f) => {
  const words = [];
  if (f.captionsPlaced > 0) words.push(count(f.captionsPlaced, "caption"));
  const unplaced = f.captions - f.captionsPlaced;
  if (unplaced > 0) words.push(f.captionsPlaced > 0 ? `(${unplaced} more ${unplaced === 1 ? "has" : "have"} no place)` : `${count(unplaced, "caption")} with no place`);
  let said = words.join(" ");
  if (f.helpOpen) said += `${said ? ", " : ""}the help${f.handName ? ` (${f.handName})` : ""}`;
  if (f.cardOpen) said += `${said ? ", " : ""}the house card`;
  return plain(`tick ${Number(f.tick).toLocaleString("en-US")}, hand ${f.hand ?? "?"}, ${f.over ? "the night is over" : (f.stage ?? "no stage")}: ${said || "no words"}`);
};

/**
 * What the tool presses around one frame: the help on the watch is opened before the frame `helpFrame` and
 * shut after it; the house card is picked up before the frame `cardFrame` and put down after it. The scripted
 * player opens neither, so without these the sheet would hold captions only. A frame number under 0 opens nothing.
 */
export const pressesAt = (index, { helpFrame = -1, cardFrame = -1 } = {}) => {
  if (helpFrame >= 0 && helpFrame === cardFrame) throw new Error("The help and the house card are opened on one frame each, not both on one frame.");
  if (helpFrame >= 0 && index === helpFrame) return { before: ["watch.help"], after: ["watch.help"], what: "the help" };
  if (cardFrame >= 0 && index === cardFrame) return { before: ["shop.card.pick"], after: ["shop.card.put"], what: "the house card" };
  return { before: [], after: [], what: null };
};

/**
 * The same presses as a script of rows by tick, counted from the preset's start (vrPoker.hands takes it): frame i
 * is drawn at tick (i + 1) * every; what it shows is opened `settle` ticks before that and shut on the tick after.
 */
export const scriptOf = ({ every, settle, helpFrame = -1, cardFrame = -1, watch = null }) => {
  if (!(every > settle)) throw new Error(`The ticks between frames (${every}) must be more than the settle (${settle}).`);
  const rows = [];
  for (const index of [helpFrame, cardFrame].filter((i) => i >= 0).sort((a, b) => a - b)) {
    const press = pressesAt(index, { helpFrame, cardFrame });
    const at = (index + 1) * every;
    // `watch`: the left hand's input raised to read the watch (`up`) and as it lies at rest (`down`). The made-up
    // player's hands lie still, and a help card on a wrist that lies on the rail cannot be read from the seat.
    const hand = watch && index === helpFrame;
    rows.push({ tick: at - settle, presses: press.before, ...(hand ? { left: watch.up } : {}) }, { tick: at + 1, presses: press.after, ...(hand ? { left: watch.down } : {}) });
  }
  return rows.sort((a, b) => a.tick - b.tick);
};

/** The frames counted by what the game's state says each shows. */
export const wordsOf = (frames) => ({
  frames: frames.length,
  captions: frames.filter((f) => f.captionsPlaced > 0).length,
  captionsNotPlaced: frames.filter((f) => f.captions > f.captionsPlaced).length,
  help: frames.filter((f) => f.helpOpen).length,
  helpWithHandName: frames.filter((f) => f.helpOpen && !!f.handName).length,
  card: frames.filter((f) => f.cardOpen).length,
  ended: frames.some((f) => f.over),
});

const short = (s, n = 480) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

/**
 * The gate's reading of the tool's record. It is never "pass": that only these three show words and that
 * nothing hangs in the air is read by eye from the sheet, and no tool here reads a picture's words. So a
 * whole record gives "none" (NOT MEASURED, with the measures), and a record that is not whole gives "fail".
 */
export const sheetLine = (record, { head, exit = 0 } = {}) => {
  const how = `\`node tools/nightsheet.mjs\` exit ${exit}`;
  if (!record || record.what !== "nightsheet") return { status: "fail", detail: `${how}; it left no record` };
  const faults = [];
  const of = String(record.commit ?? "").replace(/\+changes$/, "");
  if (!(of.length >= 7 && head && (head.startsWith(of) || of.startsWith(head)))) faults.push(`the record is of commit ${record.commit ?? "none"}, not HEAD ${String(head).slice(0, 8)}`);
  if (exit !== 0) faults.push("the tool did not exit 0");
  if (record.failed) faults.push(`it stopped: ${record.failed}`);
  if (record.ended !== true) faults.push("the night did not play to its end");
  const w = record.words ?? {};
  if (!(w.captions > 0)) faults.push("no frame holds a drawn caption");
  if (!(w.helpWithHandName > 0)) faults.push(w.help > 0 ? "the help is open in a frame but the name of the hand is not shown" : "no frame holds the help card");
  if (!(w.card > 0)) faults.push("no frame holds the house card");
  if (!Array.isArray(record.sheets) || !record.sheets.length) faults.push("no sheet was made");
  if (!Array.isArray(record.pageErrors) || record.pageErrors.length) faults.push(`the page threw: ${(record.pageErrors || ["not recorded"])[0]}`);
  if (faults.length) return { status: "fail", detail: short(`${how}; ${faults.join("; ")}`) };
  const n = record.sheets.length;
  return { status: "none", detail: short(`${how}; ${w.frames} frames of a whole night on ${count(n, "sheet")} (${record.sheets[0]}${n > 1 ? " and on" : ""}): a drawn caption in ${w.captions}, the help card with the name of the hand in ${w.helpWithHandName}, the house card in ${w.card}; that only these show words and nothing hangs in the air is read by eye from the sheet, and nobody has read it`) };
};
