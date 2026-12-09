import io
p="tests/sound.laughpool.test.ts"; s=open(p,encoding="utf8").read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
rep("""    // As the list of files stands on this commit (B2728's five missed rows have no file): F1.05 alone is left out;
    // F1.01, F1.02 and F1.17 have no file of their own and are in the pool as the cues B2.r01, D1.r03 and D2.r04
    // (the first cue of the script that names the row and has a file).
    expect(leftOut).toEqual(["F1.05"]);
    for (const id of ["F1.01", "F1.02", "F1.05", "F1.17"]) expect(inTheList(id), id).toBeUndefined();
""","""    // As the list of files stands on this commit: no row is left out. F1.05 has a file of its own since the lead's
    // B4202 (2) and B4214 (A) (its sixth take, shipped alone in this commit) and is in Sal's pool by its own name;
    // F1.01, F1.02 and F1.17 have no file of their own and are in the pool as the cues B2.r01, D1.r03 and D2.r04
    // (the first cue of the script that names the row and has a file).
    expect(leftOut).toEqual([]);
    for (const id of ["F1.01", "F1.02", "F1.17"]) expect(inTheList(id), id).toBeUndefined();
    expect(inTheList("F1.05")).toBeGreaterThan(0);
""")
rep("""    expect(laughRowsFor(engine.world, "Sal").shipped).toEqual(["B2.r01", "D1.r03", "F1.03", "F1.04"]);""",
    """    expect(laughRowsFor(engine.world, "Sal").shipped).toEqual(["B2.r01", "D1.r03", "F1.03", "F1.04", "F1.05"]);""")
rep("""      for (const id of picked) expect(["F1.01", "F1.02", "F1.05", "F1.17", "D2.r02"], `${man} started ${id}`).not.toContain(id);""",
    """      for (const id of picked) expect(["F1.01", "F1.02", "F1.17", "D2.r02"], `${man} started ${id}`).not.toContain(id);""")
open(p,"w",encoding="utf8").write(s)
