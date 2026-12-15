// The lines of tools/keyboardpass.mjs, in the words of kit/09-QA-GAUNTLET.md, row 17: "The page by keyboard
// only | Every control reached and worked; each has an accessible name and shows focus; no surface pure black
// or pure white; no em dash or exclamation point in `src/copy.ts` | Test report". Pure: it reads what the
// pass read from the page. PASS means the measure is as the row words it on the page that was opened.
export const PASS = "PASS";
export const FAIL = "FAIL";
const line = (state, name, words) => ({ state, name, words });

/** A focus ring as the page's own test reads it (tests/page.test.ts): a solid outline at least 2 px wide. */
export const ringShown = (ring) => !!ring && ring.style === "solid" && parseFloat(ring.width) >= 2;

/** Every string in a value, with the path to it. */
export const stringsOf = (value, path = "copy") => {
  if (typeof value === "string") return [{ path, text: value }];
  if (Array.isArray(value)) return value.flatMap((v, i) => stringsOf(v, `${path}[${i}]`));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => stringsOf(v, `${path}.${k}`));
  return [];
};

/** Where an em dash or an exclamation point stands in the page's words; `fileText` is src/copy.ts as written. */
export const copyFaults = (copy, fileText = "") => {
  const out = [];
  for (const s of stringsOf(copy)) {
    if (s.text.includes("\u2014")) out.push(`an em dash in ${s.path}`);
    if (s.text.includes("!")) out.push(`an exclamation point in ${s.path}`);
  }
  const dashes = (String(fileText).match(/\u2014/g) ?? []).length;
  if (dashes && !out.some((o) => o.startsWith("an em dash"))) out.push(`${dashes} em dashes in the file's own text`);
  return out;
};

/**
 * `r`: what the pass read.
 *   first: { controls: [{ id, name }], tabbed: [{ id, name, ring }] }   the first view and what Tab reached, in order
 *   dialogs: [{ opener, key, opened, focusInside, controls: [{ id, name, ring }], closedBy, closed, focusBack }]
 *   sit: { key, seated, state, canvasShown, controls: [...] }
 *   seat: { helpOpen, left, reason, stateAfter, focusAfter, sitShown } | null
 *   pure: [{ where, found: [..] }]
 *   copy: [..faults]
 *   errors: [..]
 */
export const keyboardLines = (r) => {
  const out = [];
  if (r.failed) return [line(FAIL, "every control reached", `the run failed: ${r.failed}`)];
  const first = r.first ?? { controls: [], tabbed: [] };
  const dialogs = r.dialogs ?? [];
  // Every control reached
  {
    const reached = new Set(first.tabbed.map((t) => t.id));
    const missed = first.controls.filter((c) => !reached.has(c.id));
    const faults = [];
    if (!first.controls.length) faults.push("the first view shows no control");
    if (missed.length) faults.push(`Tab did not reach ${missed.map((c) => c.id).join(", ")}`);
    for (const d of dialogs) {
      if (!d.opened) continue;
      if (!d.focusInside) faults.push(`with ${d.opener} open the focus is not inside it`);
      if (!d.controls.length) faults.push(`Tab reached no control inside ${d.opener}`);
    }
    const inside = dialogs.reduce((n, d) => n + d.controls.length, 0);
    out.push(line(faults.length ? FAIL : PASS, "every control reached", faults.length ? faults.join("; ") : `Tab reached all ${first.controls.length} controls of the first view (${first.tabbed.map((t) => t.id).filter((id, i, a) => a.indexOf(id) === i).join(", ")}) and ${inside} inside the two cards`));
  }
  // and worked
  {
    const faults = [];
    for (const d of dialogs) {
      if (!d.opened) faults.push(`${d.key} on ${d.opener} did not open it`);
      else if (!d.closed) faults.push(`${d.closedBy} did not close ${d.opener}`);
      else if (!d.focusBack) faults.push(`after ${d.opener} closed the focus did not go back to its button`);
    }
    if (dialogs.length < 2) faults.push(`${dialogs.length} of the two cards (How to play, Credits) were tried`);
    const sit = r.sit;
    if (!sit?.seated) faults.push(`${sit?.key ?? "Enter"} on "Sit down" did not seat the player`);
    else if (sit.state !== "seated" || !sit.canvasShown) faults.push(`after "Sit down" the page is in the state "${sit.state}" and the game's canvas is ${sit.canvasShown ? "shown" : "not shown"}`);
    const seat = r.seat;
    if (sit?.seated) {
      if (!seat) faults.push("the seat's own keys were not tried");
      else {
        if (!seat.helpOpen) faults.push("W, then H did not open the help on the watch");
        if (!seat.left) faults.push("L held did not leave the table");
        else if (seat.stateAfter !== "first" || !seat.sitShown) faults.push(`after leaving the page is in the state "${seat.stateAfter}" and "Sit down" is ${seat.sitShown ? "shown" : "not shown"}`);
        else if (seat.focusAfter !== "sit") faults.push(`after leaving the focus is on "${seat.focusAfter}", not on "Sit down"`);
      }
    }
    if (r.errors?.length) faults.push(`${r.errors.length} page errors: ${r.errors[0]}`);
    out.push(line(faults.length ? FAIL : PASS, "every control worked", faults.length ? faults.join("; ") : `${dialogs.map((d) => `${d.key} opened ${d.opener} and ${d.closedBy} closed it`).join("; ")}; ${r.sit.key} on "Sit down" seated the player; in the seat W, then H opened the help and L held left the table (${r.seat.reason}); the page shows "Sit down" again with the focus on it; no mouse was used`));
  }
  const all = [...first.tabbed, ...dialogs.flatMap((d) => d.controls), ...(r.sit?.controls ?? [])];
  const unique = all.filter((c, i) => all.findIndex((x) => x.id === c.id) === i);
  // each has an accessible name
  {
    const nameless = [...first.controls, ...unique].filter((c) => !String(c.name ?? "").trim());
    out.push(line(nameless.length || !unique.length ? FAIL : PASS, "each has an accessible name", nameless.length ? `no name on ${[...new Set(nameless.map((c) => c.id || "a control with no id"))].join(", ")}` : unique.length ? unique.map((c) => `${c.id}: "${c.name}"`).join("; ") : "no control was read"));
  }
  // and shows focus
  {
    const dull = unique.filter((c) => !ringShown(c.ring));
    out.push(line(dull.length || !unique.length ? FAIL : PASS, "each shows focus", dull.length ? `no focus ring (a solid outline of 2 px or more) on ${dull.map((c) => c.id).join(", ")}` : unique.length ? `${unique.length} controls, each with a solid outline when the keyboard is on it (${[...new Set(unique.map((c) => c.ring.width))].join(", ")})` : "no control was read"));
  }
  // no surface pure black or pure white
  {
    const pure = r.pure ?? [];
    const bad = pure.filter((p) => p.found.length);
    out.push(line(bad.length || !pure.length ? FAIL : PASS, "no surface pure black or pure white", bad.length ? bad.map((p) => `${p.where}: ${p.found.slice(0, 3).join(", ")}${p.found.length > 3 ? ` and ${p.found.length - 3} more` : ""}`).join("; ") : pure.length ? `none in ${pure.map((p) => p.where).join(", ")}: every colour of every shown part of the page was read (the game's own picture is not a page surface and is not read)` : "not read"));
  }
  // no em dash or exclamation point in src/copy.ts
  {
    const faults = r.copy;
    out.push(line(!Array.isArray(faults) || faults.length ? FAIL : PASS, "no em dash or exclamation point in `src/copy.ts`", !Array.isArray(faults) ? "not read" : faults.length ? faults.slice(0, 6).join("; ") : `none in the ${r.copyStrings ?? 0} texts of src/copy.ts, and no em dash in the file`));
  }
  return out;
};

export const lastLine = (lines) => {
  const fail = lines.filter((l) => l.state !== PASS).length;
  return fail === 0 ? `Keyboard pass: PASS, ${lines.length} lines.` : `Keyboard pass: FAIL, ${fail} of ${lines.length} lines not passed.`;
};
