// The blind description of kept takes (kit/12-SOUND.md, section 6; the manager's calls M18 and M19, Dec 2, 2026, 2:19 AM MT).

/** The name of the check in a ledger note and in a remake's reason. */
export const DESCRIPTION_CHECK = "the blind description";

/** "once TEN remakes have been bought on a description alone, buy no more that way until the manager has seen the list" (M19). */
export const DESCRIPTION_REMAKE_CAP = 10;

/** The remakes bought on a description alone so far, from the ledger. */
export const descriptionRemakes = (ledger) => ledger.filter((r) => /^remake of (take|piece)/.test(r.note ?? "") && (r.note ?? "").split(";")[0].includes(DESCRIPTION_CHECK) && Number(r.credits_charged) > 0);

/**
 * The words a remake on a description adds to the row's own (written in the record only; sound/sounds.json is not edited).
 * A row is here only by a call of the manager's that gives the words.
 */
export const DESCRIPTION_REMAKE_WORDS = {
  // M18: "its words adding one short metallic pop of the cap before a brief hiss".
  "beer.cap": "One short metallic pop of the cap before a brief hiss.",
};

/** The words sent by a remake on a description: the row's prompt and the manager's sentence; null where no words were given (same words again). */
export const descriptionRemakeWords = (row) => (DESCRIPTION_REMAKE_WORDS[row.id] ? `${row.prompt} ${DESCRIPTION_REMAKE_WORDS[row.id]}` : null);
