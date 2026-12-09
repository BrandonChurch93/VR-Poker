// The third buy of a row of kind `one` on the lead's word (the lead's B3601 (2) and B3616 (3), Dec 8, 2026).
//
// The kit gives a take one remake and no third buy; "A third buy of any call comes to the manager before it is
// bought (M48)". The lead's B3616 (3): "my word of B3601 (2) is the third buy under M48. One take, 3 s, up to 150
// credits, on these terms: the call differs from takes 1 and 2 in a way you name before it (both takes and both
// remakes left holes of 1.27 to 2.07 s, so the same call a third time is not bought); the hole is measured before
// anything ships; a take with a hole does not ship, the row stays NOT MET by name, and there is no fourth buy."
//
// Pure rules: the rows the lead named with the words their third call sends, and the guard, from the ledger alone.
// `sound/sounds.json` is not edited: the words live here and in the take's record, as a remake's own words do.
// Bought with: pplx credentials run '<handle>' -- node pipeline/sound/sound.mjs buy --id <row> --third "<why>"
// Nobody in the build can hear: whether other words close a hole is UNKNOWN until the take is measured.
import { unitState, BAD } from "./plan.mjs";

const num = (v) => (v === "" || v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v));

export const THIRD_ON_THE_LEADS_WORD = Object.freeze({
  "rocket.launch": Object.freeze({
    rule: "the lead's B3601 (2) and B3616 (3), Dec 8, 2026: the third buy under M48",
    // The plan reads a ledger row that begins "third take of the row" with the row's first take (unitState).
    take: 1,
    maxCredits: 150,
    // What the four buys sent (audio/records/rocket.launch.md): the row's own words, which list three sounds apart
    // ("fuse hiss, a thin rising whistle, then one sharp pop"), and for the remakes the same with a sentence
    // added. All four left one hole (1.82, 1.27, 2.07, 1.48 s; allowed 0.75 s). The change, named to the lead
    // before the call (5:46 AM MT): the words alone. They name one lasting sound that carries the take from its
    // start to the pop; the row's tail sentence stands; seconds, prompt_influence, loop and model are the row's.
    differs: "the words alone: one lasting sound (the fuse's hiss and the whistle together, without a break) from the start to the pop, where the four buys before listed three sounds apart; seconds, prompt_influence, loop and model are the row's",
    prompt: "A small bottle rocket firework flying off indoors: the fuse hisses and at once a thin whistle rises in pitch, hiss and whistle sounding together without a break for more than two seconds, ending in one sharp small pop. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices.",
    characters: 303,
    terms: "one take; the hole is measured before anything ships; a take with a hole does not ship, the row stays not met by name, and there is no fourth buy",
  }),
});

/** Whether a ledger row's note is a third take's: it begins with these words (unitState of lib/plan.mjs reads the same). */
export const isThirdNote = (note) => /^third take of the row\b/.test(String(note ?? ""));

/** A reason that would read as another call's note, or as the checks' word, is not taken. */
const READS_AS_ANOTHER = /\b(take|piece) \d+ of\b|\bremake of\b|\bretry of\b|checks? (not )?passed|refused/i;

/**
 * May the third take of `row` (a row of sound/sounds.json) be bought now, at `planned` credits, for the reason `why`?
 * Open once: the row is one the lead named, of kind `one`; its first take and its one remake are in the ledger and
 * both failed a check; no row of a third take is there (closed or open, passed or not, a failed call too: any of
 * them comes back to the lead); the call costs no more than the lead's word covers. Returns { ok, take, note } or
 * { ok: false, why }.
 */
export const thirdBuyGuard = (ledger, row, planned, why) => {
  const entry = THIRD_ON_THE_LEADS_WORD[row?.id];
  if (!entry) return { ok: false, why: `"${row?.id}" is not a row the lead gave a third buy (${Object.keys(THIRD_ON_THE_LEADS_WORD).join(", ")}; the kit gives a take one remake, and a third buy comes to the manager first, M48).` };
  if (row.kind !== "one") return { ok: false, why: `"${row.id}" is of kind ${row.kind}: the third buy on the lead's word is one whole take of a row of kind one.` };
  if (entry.prompt.length !== entry.characters) return { ok: false, why: `The third take's words are ${entry.prompt.length} characters, not the ${entry.characters} named to the lead: nothing is sent that was not named.` };
  if (entry.prompt === row.prompt) return { ok: false, why: `The third take's words are the row's own: the same call a third time is not bought (${entry.rule}).` };
  if (typeof why !== "string" || !why.trim()) return { ok: false, why: 'A third take needs its reason: --third "<what is asked otherwise>".' };
  if (READS_AS_ANOTHER.test(why) || BAD.test(why) || /[\r\n]/.test(why)) return { ok: false, why: `The reason "${why}" reads as another call's note or as the checks' own word: say in other words what is asked otherwise.` };
  const mine = ledger.filter((r) => r.row_id === row.id && r.kind === "sound");
  const had = mine.filter((r) => isThirdNote(r.note));
  if (had.length) return { ok: false, why: `"${row.id}" has its third take in the ledger (${had[0].time_mt}; ${num(had[0].credits_charged) === null ? "its row is open" : `charged ${had[0].credits_charged}`}): there is no fourth buy (${entry.rule}). It comes back to the lead.` };
  const st = unitState(ledger, row.id, "sound", entry.take);
  if (st.state !== "failed") return { ok: false, why: `Take ${entry.take} of "${row.id}" is "${st.state}" in the ledger, not failed by the take and its one remake: a third buy is of a take whose two buys both failed.` };
  if (!(planned <= entry.maxCredits)) return { ok: false, why: `The call is planned at ${planned} credits and the lead's word covers ${entry.maxCredits} at the most (${entry.rule}).` };
  return { ok: true, take: entry.take, entry, note: `third take of the row: ${why.trim()}; ${entry.rule}; other words than the takes and their remakes sent (${entry.characters} characters)` };
};
