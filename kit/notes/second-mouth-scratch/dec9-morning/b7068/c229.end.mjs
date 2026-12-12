
// ---- c229's own end (B7068 (3)), made from c224.end.mjs by c229.end.sed: the hold's read on the FILM tier ONCE, as readHold makes it, on the second copy alone, handed to the page by readHold's own route (DONNIE_MOUTHPAGE_FILM names the file where it is kept). Nothing is laid in the tree. The answer is kept to one file. No row, no bar.
if (process.env.C229_DRY === "1") { console.log("[c229] dry: the tool loaded; readHold is a " + typeof readHold + "; no vite, no browser, no page"); process.exit(0); }
{
  const o = process.env.C229_OUT;
  const list = [["second", process.env.C229_FILE]];
  if (!o || list.some((e) => !e[1] || !fs.existsSync(e[1]))) { console.log("[c229] no C229_OUT, or a file named is not there"); process.exit(3); }
  delete process.env.DONNIE_MOUTHPAGE_ROUGH;
  let failed = 0;
  for (const [name, file] of list) {
    const t0 = Date.now();
    try {
      process.env.DONNIE_MOUTHPAGE_FILM = file;
      const r = await readHold("film");
      fs.writeFileSync(o + "." + name + ".json", JSON.stringify({ tier: "film", name, file, head: r.head, ms: Date.now() - t0, hold: r.hold }));
      console.log("[c229] " + name + ", film tier, " + r.head + ": read in " + (Date.now() - t0) + " ms; loop points " + r.hold.loopPoints + "; shapes set " + r.hold.shapesSet + "; " + r.hold.pits.map((p) => p.side + ": point " + p.point + " at px " + p.at.join(", ") + ", box x " + p.box[0] + " to " + p.box[2] + ", y " + p.box[1] + " to " + p.box[3] + "; " + partsSaid(p.by) + "; dark px of the mouth's piece " + p.darkPiece).join(" | "));
    } catch (e) { failed++; console.log("[c229] " + name + ": FAILED after " + (Date.now() - t0) + " ms: " + String((e && e.stack) || e).slice(0, 800)); }
  }
  process.exit(failed ? 1 : 0);
}
