// The lines of tools/pagestills.mjs, in the words of kit/09-QA-GAUNTLET.md, row 16: "A phone-width window; a
// browser without WebGL | The picture of the room and one sentence; nothing that looks playable; no error on
// screen | Two stills". Pure: it reads what was read from each page. PASS means the measure is as the row
// words it on the page that was opened; whether the still looks right is read by eye, and no line says so.
export const PASS = "PASS";
export const FAIL = "FAIL";
const line = (state, name, words) => ({ state, name, words });

/** How many sentences a text holds: it is cut after each full stop that a space follows. */
export const sentences = (text) =>
  String(text)
    .split(/(?<=\.)\s+/)
    .filter((part) => part.trim().length > 0).length;

/** Words that read as an error to a visitor, in what the page shows. */
const ERROR_WORDS = /\b(error|exception|undefined|NaN|null|failed to|cannot read|stack trace|TypeError|ReferenceError)\b/i;

/**
 * `views`: one for each of the row's two windows, in the row's order:
 * { key: "phone" | "noWebgl", what, wantState, wantSentence, read, still, errors, console, premise, failed? }.
 * `read` is what the page showed: { state, say, sayShown, stillShown, controls, text, canvasShown }.
 * `titleWords`: texts of the page that are not the sentence (the title, the stand-in note).
 */
export const pageStillLines = (views, { titleWords = [] } = {}) => {
  const out = [];
  for (const v of views) {
    const of = `(${v.what})`;
    if (v.failed) {
      out.push(line(FAIL, `the picture of the room and one sentence ${of}`, `the run failed: ${v.failed}`));
      continue;
    }
    const r = v.read ?? {};
    // the window is what the row names
    out.push(line(v.premise?.ok ? PASS : FAIL, `the window is ${v.what}`, v.premise?.words ?? "not read"));
    // The picture of the room and one sentence
    {
      const faults = [];
      if (r.state !== v.wantState) faults.push(`the page is in the state "${r.state}", not "${v.wantState}"`);
      if (!r.stillShown) faults.push("the picture of the room is not shown");
      if (!r.sayShown) faults.push("no sentence is shown");
      else if (r.say !== v.wantSentence) faults.push(`the sentence shown is "${r.say}", not src/copy.ts's "${v.wantSentence}"`);
      else if (sentences(r.say) !== 1) faults.push(`${sentences(r.say)} sentences, not one`);
      let rest = String(r.text ?? "");
      for (const w of [...titleWords, v.wantSentence]) rest = rest.replace(w, "");
      if (rest.trim()) faults.push(`other words on the page: "${rest.trim().replace(/\s+/g, " ").slice(0, 120)}"`);
      out.push(line(faults.length ? FAIL : PASS, `the picture of the room and one sentence ${of}`, faults.length ? faults.join("; ") : `the picture is shown, and the one sentence under it: "${r.say}"`));
    }
    // nothing that looks playable
    {
      const controls = r.controls ?? [];
      const faults = [];
      if (controls.length) faults.push(`${controls.length} controls are shown: ${controls.map((c) => c.name || c.id).join(", ").slice(0, 160)}`);
      if (r.canvasShown) faults.push("the game's own canvas is shown");
      out.push(line(faults.length ? FAIL : PASS, `nothing that looks playable ${of}`, faults.length ? faults.join("; ") : "no button, link or field is shown, and the game's canvas is not shown"));
    }
    // no error on screen
    {
      const faults = [];
      const shownWords = String(r.text ?? "");
      const m = shownWords.match(ERROR_WORDS);
      if (m) faults.push(`the page shows the word "${m[0]}"`);
      if (v.errors?.length) faults.push(`${v.errors.length} page errors: ${v.errors[0]}`);
      out.push(line(faults.length ? FAIL : PASS, `no error on screen ${of}`, faults.length ? faults.join("; ") : `no word of an error in what the page shows, and no error thrown in the page; ${v.console?.length ?? 0} console lines of the kind "error"${v.console?.length ? ` (not on screen: ${String(v.console[0]).slice(0, 140)})` : ""}`));
    }
    // Two stills
    out.push(line(v.still ? PASS : FAIL, `a still ${of}`, v.still ? `${v.still.file}, ${v.still.width}x${v.still.height}; nobody has read it by eye` : "no still was made"));
  }
  for (const key of ["phone", "noWebgl"]) if (!views.some((v) => v.key === key)) out.push(line(FAIL, `a still (${key === "phone" ? "a phone-width window" : "a browser without WebGL"})`, "not run"));
  return out;
};

export const lastLine = (lines) => {
  const fail = lines.filter((l) => l.state !== PASS).length;
  return fail === 0 ? `Page stills: PASS, ${lines.length} lines; the two stills are not read by eye.` : `Page stills: FAIL, ${fail} of ${lines.length} lines not passed.`;
};
