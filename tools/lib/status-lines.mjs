import { checkLedger, parseCsv } from "../../pipeline/sound/lib/ledger.mjs";

// Completed phase rows also carry a date and gate receipts after the word "done".
export const remainingPhases = (table) => table.split("\n")
  .filter((line) => /^\| \d/.test(line))
  .map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()))
  .filter((row) => !/^done\b/i.test(row[3]));

// Time stamps, notes and even line breaks can be quoted in this CSV. Count closed
// charges; a missing ledger in a sparse checkout is not evidence of zero spend.
const number = (n) => n.toLocaleString("en-US");
export const creditLine = (csv, authorized) => {
  const label = "ElevenLabs credits spent:";
  if (!Number.isFinite(authorized) || authorized < 0) return `${label} UNKNOWN (check explicit authorization).`;
  const limit = `${number(authorized)} explicitly authorized`;
  if (!csv?.trim()) return `${label} UNKNOWN (ledger unavailable); ${limit}.`;
  try {
    const rows = parseCsv(csv);
    const { total, faults } = checkLedger(rows, Infinity);
    if (faults.length || !Number.isFinite(total)) return `${label} UNKNOWN (ledger not reconciled); ${limit}.`;
    return `${label} ${number(total)} of ${limit}; ${number(Math.max(0, total - authorized))} over.`;
  } catch {
    return `${label} UNKNOWN (invalid ledger); ${limit}.`;
  }
};
