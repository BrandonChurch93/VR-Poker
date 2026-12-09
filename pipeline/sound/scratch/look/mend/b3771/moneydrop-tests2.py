p='tests/livesound.loader.test.ts'; s=open(p).read()
a='''    // asked for 996 to 1,009 s after the page was opened. Here they are the 53rd to the 56th file (the 44th
    // to the 47th before the nine lines of the opening went ahead of them, the lead's B2946 (2)), and every
    // played sound's file is inside the 239, the list and the probe counted with them.
    expect(["sfx/street.car_pass.1", "sfx/street.car_pass.2", "sfx/street.horn_far", "sfx/street.siren_pass"].map(place)).toEqual([53, 54, 55, 56]);
'''
b='''    // asked for 996 to 1,009 s after the page was opened. Here they are the 57th to the 60th file (the 44th
    // to the 47th before the nine lines of the opening went ahead of them, the lead's B2946 (2); the 53rd to
    // the 56th before money.drop's four files went ahead of them), and every played sound's file is inside
    // the 239, the list and the probe counted with them.
    expect(["sfx/street.car_pass.1", "sfx/street.car_pass.2", "sfx/street.horn_far", "sfx/street.siren_pass"].map(place)).toEqual([57, 58, 59, 60]);
'''
assert s.count(a)==1; open(p,'w').write(s.replace(a,b))
