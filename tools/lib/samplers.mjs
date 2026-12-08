// THE SAMPLERS' NUMBERS, in one place (the lead's Decision B166, Dec 2, 2026, 10:26 AM MT).
// A sampler's file name carries a number (export.files.soundSampler and export.files.radioSampler of the config:
// "VR Poker - Sound Sampler <NN> - ..."). Brandon has the files 01 to 08. A number once given is never given to
// another file (house rule 11: no two exported files ever share a name).
// Before this file a sampler's number was its group's place among the groups with kept sounds, and the radio's
// was that count plus 1. So the day the shop's sounds came on the list, the shop took 08 and the radio moved to
// 09: two files named 08. Now every number is written here, once, and both tools read it from here.
// To add a sampler: give it the next free number at the end of this table. Never change a line that stands.

/** The key of the radio sampler in the table. It is not a group of sound/sounds.json. */
export const RADIO = "the radio";
/** The radio sampler made again with the manager's call M57 in it (kit/addenda/012, section 3.5): a new film, so a new number. */
export const RADIO_M57 = "the radio, with M57";
/** The sampler of the pieces bought again (the manager's calls M56 and M59). It is not a group of sound/sounds.json. */
export const REMADE = "remade pieces";

/** Each sampler's number: a group's key of sound/sounds.json, or RADIO, RADIO_M57, REMADE. Delivered: 01 to 09. */
export const SAMPLER_NUMBERS = Object.freeze({
  beds: 1,
  cards: 2,
  drinks: 3,
  fire: 4,
  small: 5,
  room: 6,
  hands: 7,
  [RADIO]: 8,
  shop: 9,
  [RADIO_M57]: 10,
  [REMADE]: 11,
});

/**
 * THE SEVEN CUT PIECES of the manager's calls M61 to M63 (kit/addenda/013, sections 3.1 to 3.3 and 3.6; the
 * film is M59's): each row of sound/sounds.json and the numbers of its pieces, in the order played. Each is cut
 * from a longer take bought again on a note (M56, kit/addenda/012). Piece 2 of peanut.ashtray is not one of
 * them. tools/sampler.mjs --remade plays these BY NAME, each once, under REMADE_NAME, and draws on each card
 * the line the sound's buyer wrote in its record (`cardLine`).
 * `blindWords`: the cards of this row also show the blind tool's words on the cut, read from the record
 * (kit/addenda/013, section 3.1, says it of the ash; the manager's call M76, Dec 2, 2026, 3:38 PM MT, speaks
 * of all seven answers, so it is on for the three rows). An answer that describes no sound is not printed:
 * NO_DESCRIPTION of tools/sampler.mjs.
 */
export const REMADE_PIECES = Object.freeze([
  Object.freeze({ row: "cigar.ash", pieces: Object.freeze([1, 2, 3]), blindWords: true }),
  Object.freeze({ row: "watch.button", pieces: Object.freeze([1, 2, 3]), blindWords: true }),
  Object.freeze({ row: "peanut.ashtray", pieces: Object.freeze([1]), blindWords: true }),
]);
/** The words of that sampler's name, in <Group>'s place of export.files.soundSampler. */
export const REMADE_NAME = "Remade Pieces";

/** What is wrong with a table of numbers, in plain words; an empty list when nothing is. Pure. */
export const numberFaults = (numbers = SAMPLER_NUMBERS) => {
  const faults = [];
  const by = new Map();
  for (const [key, n] of Object.entries(numbers)) {
    if (!Number.isInteger(n) || n < 1 || n > 99) faults.push(`${key} has the number ${n}; a sampler's number is a whole number from 1 to 99.`);
    else if (by.has(n)) faults.push(`${key} and ${by.get(n)} both have the number ${n}; a number is given once.`);
    else by.set(n, key);
  }
  return faults;
};

/** The next number nobody has. Pure. */
export const nextFreeNumber = (numbers = SAMPLER_NUMBERS) => Math.max(0, ...Object.values(numbers).filter(Number.isInteger)) + 1;

/**
 * The number of a sampler: a group's key, or RADIO. Pure. It throws for a key with no number, and for a table
 * with a fault, so that a new group never takes a number by its place in a list.
 */
export const samplerNumberOf = (key, numbers = SAMPLER_NUMBERS) => {
  const faults = numberFaults(numbers);
  if (faults.length) throw new Error(`The samplers' numbers (tools/lib/samplers.mjs) are not in order: ${faults.join(" ")}`);
  if (!Object.hasOwn(numbers, key)) throw new Error(`The sampler "${key}" has no number yet. Give it the next free one, ${nextFreeNumber(numbers)}, at the end of SAMPLER_NUMBERS in tools/lib/samplers.mjs. A number once given is never given to another file.`);
  return numbers[key];
};

// THE HELD ROWS (the manager's call M48 and the lead's ruling of Dec 2, 2026, 10:56 AM MT).
// A row of a group with no kept file is "held": the group's sampler cannot play it, so it names it, on one
// silent card at the end. The tool finds such a row by itself: a row of sound/sounds.json of the group that has
// no piece in the list of what ships (public/audio/manifest.json). What it cost and which check it failed are
// read from the ledger (audio/LEDGER.csv), never typed.

/** The ledger, from the repo's root. */
export const LEDGER = "audio/LEDGER.csv";

/** The rows of a text of comma-separated values, each a list of fields; a field in double quotes may hold commas. Pure. */
export const csvRows = (text) => {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
};

/** The rows of a group that are held: in sound/sounds.json, with no piece in the list of what ships. Pure. */
export const heldRowsOf = (sounds, manifest, key) =>
  sounds.sounds.filter((s) => s.group === key && !(manifest.items?.[s.id]?.pieces?.length > 0)).map((s) => ({ id: s.id, kind: s.kind, soundsLike: s.sounds_like }));

/**
 * What the ledger says of some rows. Pure: `text` is the ledger's text, `ids` the rows' ids.
 * Returns a Map id -> { calls, takes, remakes, creditsCharged, failed, checksNotPassed: [..], lines: [..] }
 * (`lines` are the ledger's line numbers, from 1). A row the ledger does not name has calls 0.
 */
export const heldCostsOf = (text, ids) => {
  const rows = csvRows(text);
  const head = rows[0] ?? [];
  const col = (name) => head.indexOf(name);
  const [iRow, iCharged, iNote] = [col("row_id"), col("credits_charged"), col("note")];
  if (iRow < 0 || iCharged < 0 || iNote < 0) throw new Error(`The ledger has no column row_id, credits_charged or note; its first line is: ${head.join(",")}`);
  const out = new Map(ids.map((id) => [id, { calls: 0, takes: 0, remakes: 0, thirds: 0, thirdsFailed: 0, creditsCharged: 0, failed: 0, checksNotPassed: [], lines: [] }]));
  rows.forEach((r, i) => {
    const e = out.get(r[iRow]);
    if (!e || i === 0) return;
    const note = r[iNote] ?? "";
    e.calls += 1;
    e.lines.push(i + 1);
    if (/^remake of take \d+/.test(note)) e.remakes += 1;
    else if (/^take \d+/.test(note)) e.takes += 1;
    // A third take on the lead's word (the ledger's row begins "third take of the row"; pipeline/sound/lib/thirdword.mjs).
    const third = /^(third|fourth|fifth) take of the row\b/.test(note);
    if (third) e.thirds += 1;
    const charged = Number(r[iCharged]);
    if (Number.isFinite(charged)) e.creditsCharged += charged;
    const not = /check not passed: ([^;]+);/.exec(note);
    if (not) { e.failed += 1; if (third) e.thirdsFailed += 1; if (!e.checksNotPassed.includes(not[1].trim())) e.checksNotPassed.push(not[1].trim()); }
  });
  return out;
};

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * The words of the card for one held row. Pure. `cost` is heldCostsOf's entry, or null when there is no ledger.
 * The sentence "every take and its one remake failed the check ..." is written only when the ledger says so
 * of this row: every call failed, the same one check, and each take has its one remake.
 */
export const heldWordsOf = (row, cost) => {
  if (!cost) return `${row.id}: waiting. No file of it ships. The ledger (${LEDGER}) is not on this tree: why, and what it cost, UNKNOWN.`;
  if (!cost.calls) return `${row.id}: waiting. No file of it ships. The ledger (${LEDGER}) has no call for it: nothing was bought for it.`;
  // A third take on the lead's word is told apart: it is no take and no remake of the kit's two buys.
  const thirds = cost.thirds ?? 0;
  const thirdsFailed = cost.thirdsFailed ?? 0;
  const all = cost.failed - thirdsFailed === cost.calls - thirds && cost.checksNotPassed.length === 1 && cost.remakes === cost.takes && cost.takes > 0;
  const ofThird = !thirds ? "" : thirdsFailed === thirds ? `, and so did ${plural(thirds, "third take")} bought on the lead's word` : `; ${plural(thirds, "third take")} bought on the lead's word passed the checks as they stand and does not ship (it is held: the row's record says why)`;
  const why = all ? `Every take and its one remake failed the check "${cost.checksNotPassed[0]}"${ofThird}` : `${cost.failed} of its ${plural(cost.calls, "call")} failed a check${cost.checksNotPassed.length ? ` (${cost.checksNotPassed.map((c) => `"${c}"`).join(", ")})` : ""}`;
  return `${row.id}: waiting. ${why} (${plural(cost.takes, "take")}, ${plural(cost.remakes, "remake")}${thirds ? `, ${plural(thirds, "third take")}` : ""}). Cost: ${plural(cost.creditsCharged, "credit")} charged, for ${plural(cost.calls, "call")}.`;
};
