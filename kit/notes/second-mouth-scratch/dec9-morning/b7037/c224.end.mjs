
// ---- c224's own end (B7037 (3)): the hold's read on the FILM tier twice, as readHold makes it: first the trial, then the copy,
// each handed to the page by readHold's own route (DONNIE_MOUTHPAGE_FILM names the file where it is kept; the page gets its bytes
// in place of the tree's film head). Nothing is laid in the tree. The answers are kept to two files. No row, no bar.
if (process.env.C224_DRY === "1") { console.log("[c224] dry: the tool loaded; readHold is a " + typeof readHold + "; no vite, no browser, no page"); process.exit(0); }
{
  const o = process.env.C224_OUT;
  const list = [["trial", process.env.C224_TRIAL], ["copy", process.env.C224_COPY]];
  if (!o || list.some((e) => !e[1] || !fs.existsSync(e[1]))) { console.log("[c224] no C224_OUT, or a file named is not there"); process.exit(3); }
  delete process.env.DONNIE_MOUTHPAGE_ROUGH;
  let failed = 0;
  for (const [name, file] of list) {
    const t0 = Date.now();
    try {
      process.env.DONNIE_MOUTHPAGE_FILM = file;
      const r = await readHold("film");
      fs.writeFileSync(o + "." + name + ".json", JSON.stringify({ tier: "film", name, file, head: r.head, ms: Date.now() - t0, hold: r.hold }));
      console.log("[c224] " + name + ", film tier, " + r.head + ": read in " + (Date.now() - t0) + " ms; loop points " + r.hold.loopPoints + "; shapes set " + r.hold.shapesSet + "; " + r.hold.pits.map((p) => p.side + ": point " + p.point + " at px " + p.at.join(", ") + ", box x " + p.box[0] + " to " + p.box[2] + ", y " + p.box[1] + " to " + p.box[3] + "; " + partsSaid(p.by) + "; dark px of the mouth's piece " + p.darkPiece).join(" | "));
    } catch (e) { failed++; console.log("[c224] " + name + ": FAILED after " + (Date.now() - t0) + " ms: " + String((e && e.stack) || e).slice(0, 800)); }
  }
  process.exit(failed ? 1 : 0);
}
