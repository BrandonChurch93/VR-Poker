p='pipeline/sound/lib/rest.mjs'; s=open(p).read()
a='''    none: ["B2.r01", "D2.r02", "C10.r01"],
'''
assert s.count(a)==1
s=s.replace(a,'''    none: ["C10.r01"],
    // The lead's mail B937 (3): "B2.r01 and D2.r02 (bought once, missed): a second take each inside Job 3's
    // ceiling". The two cues bought alone that missed have their one second take after all; C10.r01 passed and has none.
    cuesOnWord: { ids: ["B2.r01", "D2.r02"], rule: "the lead's mail B937 (3), Dec 5, 2026, 11:26 AM MT" },
''')
a='''`none`: the three cues bought alone have no remake (B827 (6)).'''
assert s.count(a)==1
s=s.replace(a,'''`none`: a cue bought alone has no remake (B827 (6)); since B937 (3) that is
  // C10.r01 alone, and `cuesOnWord` names the two that have one.''')
a='''  return `failed check, ${String(missed).replace(/checks? (not )?passed/g, "check").replace(/;/g, ",")}. The second take (${REST9.kitRemake.rule}): ${what} -- nothing is changed in what is sent: the kit buys this remake at once, as one more draw, and there is no third take of anything`;'''
assert s.count(a)==1
s=s.replace(a,'''  const cue = REST9.kitRemake.cuesOnWord.ids.includes(unit.key) ? ` -- a cue bought alone, which had no remake by the lead's mail B827 (6): its one second take is on the lead's word (${REST9.kitRemake.cuesOnWord.rule})` : "";
  return `failed check, ${String(missed).replace(/checks? (not )?passed/g, "check").replace(/;/g, ",")}. The second take (${REST9.kitRemake.rule}): ${what}${cue} -- nothing is changed in what is sent: the kit buys this remake at once, as one more draw, and there is no third take of anything`;''')
open(p,'w').write(s)
p='tests/sound.secondnow.test.ts'; s=open(p).read()
a='''    expect(REST9.kitRemake.none).toEqual(["B2.r01", "D2.r02", "C10.r01"]);
'''
assert s.count(a)==1
s=s.replace(a,'''    expect(REST9.kitRemake.none).toEqual(["C10.r01"]);
    // The lead's mail B937 (3): the two cues bought alone that missed have one second take each, and no third.
    expect(REST9.kitRemake.cuesOnWord.ids).toEqual(["B2.r01", "D2.r02"]);
    for (const cue of REST9.kitRemake.cuesOnWord.ids) {
      expect(kitRemakeOf([...old, row(cue, missed)], unit(cue)).ok).toBe(true);
      expect(kitRemakeOf([...old, row(cue, note("checks passed"))], unit(cue)).ok).toBe(false);
      expect(kitRemakeOf([...old, row(cue, missed), row(cue, `remake of take 1 of 1: x; ${missed}`)], unit(cue)).ok).toBe(false);
      const why = secondWhyKitNow({ unit: { ...unit(cue), first: 0 }, missed: "check not passed: stop-start" }) as string;
      expect(why).toContain("B937 (3)");
      expect(why).toContain("nothing is changed in what is sent");
      expect(why).not.toMatch(/;|checks? (not )?passed/);
    }
    expect(secondWhyKitNow({ unit: { ...unit("F1.18"), first: 0 }, missed: "x" })).not.toContain("B937 (3)");
''')
open(p,'w').write(s)
print('cues patched')
