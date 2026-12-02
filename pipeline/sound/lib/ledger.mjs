// The ledger of every paid ElevenLabs call (kit/12-SOUND.md, section 5): one row a call, written before
// the call with its planned credits and closed after it with what was charged. Pure functions here; the
// file is audio/LEDGER.csv. A row with planned credits and no credits charged is a call that was cut off.
import fs from "node:fs";
import path from "node:path";

export const COLUMNS = [
  "time_mt", // when the row was opened, Mountain Time
  "row_id", // the id of the sound row, or of the talk piece or line
  "kind", // sound or voice
  "model",
  "seconds_or_characters",
  "planned_credits",
  "credits_charged",
  "running_total", // this project's total after the row
  "account_remaining", // the account's credits read just after the call (a cross-check only)
  "note",
];

const quote = (v) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const toCsv = (rows) => [COLUMNS.join(","), ...rows.map((r) => COLUMNS.map((c) => quote(r[c])).join(","))].join("\n") + "\n";

export const parseCsv = (text) => {
  const table = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      table.push(row);
      row = [];
      cell = "";
    } else if (ch !== "\r") cell += ch;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    table.push(row);
  }
  if (!table.length) return [];
  const head = table[0];
  if (head.join(",") !== COLUMNS.join(",")) throw new Error(`The ledger's first line is not the ten columns of kit/12-SOUND.md, section 5: ${head.join(",")}`);
  return table.slice(1).filter((r) => r.some((c) => c !== "")).map((r) => Object.fromEntries(COLUMNS.map((c, i) => [c, r[i] ?? ""])));
};

export const readLedger = (file) => (fs.existsSync(file) ? parseCsv(fs.readFileSync(file, "utf8")) : []);

export const writeLedger = (file, rows) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, toCsv(rows));
  fs.renameSync(tmp, file);
};

export const num = (v) => (v === "" || v === undefined || v === null ? null : Number(v));

/** This project's spend: the sum of what every closed row was charged. */
export const runningTotal = (rows) => rows.reduce((t, r) => t + (num(r.credits_charged) ?? 0), 0);

/** Rows that were planned and never closed: calls that were cut off. */
export const openRows = (rows) => rows.map((r, index) => ({ r, index })).filter(({ r }) => num(r.planned_credits) !== null && num(r.credits_charged) === null);

/** The one rule for every paid call: no open row, and the running total plus the cost at or under the cap. */
export const mayBuy = (rows, planned, cap) => {
  const total = runningTotal(rows);
  const open = openRows(rows).length;
  if (!(Number.isFinite(planned) && planned > 0)) return { ok: false, total, after: total, why: `the planned cost is not a number above 0 (${planned})` };
  if (open) return { ok: false, total, after: total + planned, why: `${open} row of the ledger was planned and never closed; close it by the failed-call rule first` };
  if (total + planned > cap) return { ok: false, total, after: total + planned, why: `the running total ${total} plus ${planned} is ${total + planned}, over the cap of ${cap}` };
  return { ok: true, total, after: total + planned, why: "" };
};

/** Opens a row before the call. Returns the new rows and the row's index. */
export const planRow = (rows, entry) => {
  const row = { ...Object.fromEntries(COLUMNS.map((c) => [c, ""])), ...entry, credits_charged: "", running_total: "", account_remaining: "" };
  return { rows: [...rows, row], index: rows.length };
};

/** Closes a row after the call with what was charged. */
export const closeRow = (rows, index, { charged, accountRemaining, note }) => {
  if (!(Number.isFinite(charged) && charged >= 0)) throw new Error(`What was charged must be a number of 0 or more (${charged})`);
  const out = rows.map((r) => ({ ...r }));
  const r = out[index];
  if (!r) throw new Error(`The ledger has no row ${index}`);
  if (num(r.credits_charged) !== null) throw new Error(`Row ${index} (${r.row_id}) is closed already`);
  r.credits_charged = String(charged);
  r.running_total = String(runningTotal(out.slice(0, index + 1)));
  r.account_remaining = accountRemaining === null || accountRemaining === undefined ? "" : String(accountRemaining);
  if (note) r.note = r.note ? `${r.note}; ${note}` : note;
  return out;
};

/** What a gate asks: the rows add up, none is open, and the total is at or under the cap. */
export const checkLedger = (rows, cap) => {
  const faults = [];
  let total = 0;
  rows.forEach((r, i) => {
    const charged = num(r.credits_charged);
    if (num(r.planned_credits) === null) faults.push(`row ${i + 1} (${r.row_id}) has no planned credits`);
    if (charged === null) {
      faults.push(`row ${i + 1} (${r.row_id}) was planned and never closed`);
      return;
    }
    if (!(charged >= 0)) faults.push(`row ${i + 1} (${r.row_id}) has a charge that is not a number of 0 or more`);
    total += charged;
    if (num(r.running_total) !== total) faults.push(`row ${i + 1} (${r.row_id}) says the running total is ${r.running_total}; the rows add up to ${total}`);
  });
  if (total > cap) faults.push(`the total ${total} is over the cap of ${cap}`);
  return { total, faults };
};

/** The measured price, from the ledger itself: credits a second for sounds, credits a character for voices. */
export const measuredPrice = (rows, kind) => {
  let credits = 0;
  let amount = 0;
  for (const r of rows) {
    const charged = num(r.credits_charged);
    const n = num(r.seconds_or_characters);
    if (r.kind !== kind || charged === null || charged <= 0 || !n || /failed call:|cut off:|thrown away:/i.test(r.note)) continue; // a call that gave no kept take; the buyer's own reasons (a retry's "was refused") do not count
    credits += charged;
    amount += n;
  }
  return amount > 0 ? credits / amount : null;
};
