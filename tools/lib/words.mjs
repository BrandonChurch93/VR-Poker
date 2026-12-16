// What a helper command prints about a drawn frame, from what the page gave it. Pure: nothing here opens a
// page or a file. A game preset (hand.*, night.*) is drawn by the game's scene, which has no count of what
// was built and no face shapes (`stats().built` and `info().shapes` are absent there); a preset of the
// Phase 0 test scene has both. Each line says what it has and says plainly what it was not given.
// Tests: tests/tools.words.test.ts.

const count = (n) => Math.round(n).toLocaleString("en-US");
const isNumber = (n) => typeof n === "number" && Number.isFinite(n);

/** "One sample: N triangles in M draws. Built: ..." for a still; never throws on a part that is absent. */
export const costWords = (stats) => {
  const per = stats?.perSample;
  const one = per && isNumber(per.triangles) && isNumber(per.calls) ? `One sample: ${count(per.triangles)} triangles in ${count(per.calls)} draws.` : "One sample: the page gave no count of triangles and draws.";
  const b = stats?.built;
  const built = b && isNumber(b.triangles)
    ? `Built: ${count(b.triangles)} triangles${isNumber(b.headPoints) ? `, ${count(b.headPoints)} head points in three heads` : ""}.`
    : "Built: the page gave no count for this scene (the game's scene gives none; only the Phase 0 test scene does).";
  return `${one} ${built}`;
};

/** The line about the face shapes of the heads; never throws when the page names none. */
export const shapesWords = (shapes) => {
  const all = shapes && typeof shapes === "object" ? Object.entries(shapes) : [];
  if (!all.length) return "Face shapes: the page named none for this scene (the game's scene names none; only the Phase 0 test scene does).";
  const missing = all.filter(([, s]) => s.found !== s.wanted);
  return missing.length ? `Face shapes missing: ${missing.map(([n, s]) => `${n} ${(s.missing ?? []).join(" ")}`).join("; ")}` : `Face shapes: every name found on every head (${all.map(([, s]) => s.found).join(", ")}).`;
};

/**
 * The line about what the page says is drawn (B8065): each man of `info().men` (built and from which set, or
 * the stand-in his files fell back to, and why) and `info().standInStatus` (the register's stand-in rows and the
 * page's flags). Never throws on a part the page did not give; says so instead.
 */
export const drawnWords = (men, status) => {
  const all = men && typeof men === "object" ? Object.entries(men) : [];
  const menSaid = all.length
    ? `Men: ${all.map(([name, m]) => (m?.drawn === "built" ? `${name} built (${m.set ?? "set not named"})` : `${name} ${m?.drawn ?? "not said"}${m?.why ? ` (${m.why})` : ""}`)).join(", ")}.`
    : "Men: the page named none for this scene.";
  if (!status || typeof status !== "object") return `${menSaid} Stand-ins: the page gave no status for this scene.`;
  const flagged = Array.isArray(status.flagged) ? status.flagged.length : 0;
  const apart = Array.isArray(status.flaggedNotInRegister) ? status.flaggedNotInRegister : [];
  const register = status.registerKnown
    ? `${count(status.registerStandIns)} of ${count(status.registerRows)} rows of the register are stand-ins (${Object.entries(status.byUnit ?? {}).map(([u, n]) => `${u} ${count(n)}`).join(", ") || "none"})`
    : "the build had no register, so the count is the page's flags alone";
  const disagree = apart.length ? ` ${count(apart.length)} flagged on the page and not a stand-in in the register: ${apart.join(", ")}.` : "";
  return `${menSaid} Stand-ins: ${register}; ${count(flagged)} flagged on this page; ${count(status.total)} in all.${disagree}`;
};
