process.env.QUIET = "1";
const R = process.cwd() + "/"; const { count } = await import("/tmp/wp/rest/under.mts"); const { CURLS } = await import(R + "src/hands/poses.ts");
for (const [cn, curl] of [["the rest's curl", null], ["loose", CURLS.loose], ["fist", CURLS.fist], ["open", CURLS.open]] as const)
  for (const eyes of [false, true]) { let best: any = null;
    for (let dx = -0.2; dx <= 0.2001; dx += 0.005) for (let dz = -0.02; dz <= 0.2001; dz += 0.005) { const d = Math.hypot(dx, dz); if (best && d >= best.d) continue;
      if (count("left", dx, dz, curl as any, eyes).every((n: number) => n === 0)) best = { d, dx, dz }; }
    const at40 = count("left", 0.04, 0.007, curl as any, eyes);
    console.log(`${cn}, ${eyes ? "from the eyes" : "plumb"}: at 40 outward and 7 back the five cards read ${at40.join(" ")}; least move that clears all five by a 5 mm grid: ${best ? `${(best.d * 1000).toFixed(0)} mm (${(best.dx * 1000).toFixed(0)} outward, ${(best.dz * 1000).toFixed(0)} toward the player)` : "none inside 200 mm"}`); }
