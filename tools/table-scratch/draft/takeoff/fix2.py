R='/home/user/workspace/VR-Poker/'
p=R+'src/scenes/table/takeoff.ts'; s=open(p).read()
old='''  /** It is outside the table, in Sal's hand, at since + this. */'''
new='''  /** It is clear of the table's edge, still at that level, at since + this. */
  clearTicks: 146,
  /** It is outside the table, in Sal's hand, at since + this. */'''
assert old in s; s=s.replace(old,new)
old='''    [TAKE_WAY.outTicks, [out[0], level, out[1]]],'''
new='''    [TAKE_WAY.clearTicks, [out[0], level, out[1]]],
    [TAKE_WAY.outTicks, [out[0], Math.min(level, TABLE.feltY + TAKE_WAY.out[1]), out[1]]],'''
assert old in s; s=s.replace(old,new)
old=''' * The points of a thing's way off the table, from where it rests: [age, place]. Up to `level`; level to over
 * the rail where a serve starts; on, level, to Sal's hand outside the rail; down beside the table; in under
 * its edge.'''
new=''' * The points of a thing's way off the table, from where it rests: [age, place]. Up to `level`; level to over
 * the rail where a serve starts; on, level, to clear of the table's edge; down to Sal's hand outside the rail;
 * down beside the table; in under its edge.'''
assert old in s; s=s.replace(old,new)
open(p,'w').write(s)
p=R+'tests/table.takeoff.test.ts'; s=open(p).read()
old='''          leastRail = Math.min(leastRail, Math.max(overRail, underTop));'''
new='''          // Over the rail by 2 mm, or under the top (the way's own TAKE_WAY.underTopM, to the float).
          if (underTop >= -1e-9) leastUnder = Math.min(leastUnder, underTop);
          else leastRail = Math.min(leastRail, overRail);'''
assert old in s; s=s.replace(old,new)
old='''      let leastRail = Infinity;'''
new='''      let leastRail = Infinity;
      let leastUnder = Infinity;'''
assert old in s; s=s.replace(old,new)
s=s.replace('least height over the rail or under the top, m','least height over the rail, m')
old='''least over the rail or under the top ${(leastRail * 1000).toFixed(1)} mm'''
new='''least over the rail ${(leastRail * 1000).toFixed(1)} mm, its top under the felt by ${Number.isFinite(leastUnder) ? (leastUnder * 1000 + TAKE_WAY.underTopM * 1000).toFixed(1) : "(never under the table)"} mm at least where it is under the table'''
assert old in s; s=s.replace(old,new)
old='''          if (mm(p, rest) > 5) handOff = Math.max(handOff, mm(plan.target, want));'''
new='''          if (mm(p, rest) > 5) { const d = mm(plan.target, want); if (a < TAKE_WAY.outTicks) handOff = Math.max(handOff, d); else handOffOut = Math.max(handOffOut, d); }'''
assert old in s; s=s.replace(old,new)
s=s.replace('''      let handOff = 0;''','''      let handOff = 0;
      let handOffOut = 0;''')
old="Sal's palm from its hold ${handOff.toFixed(1)} mm at most, his longest step"
new="Sal's palm from its hold ${handOff.toFixed(1)} mm at most to +155 and ${handOffOut.toFixed(1)} mm from +156, his palm's longest step"
assert old in s; s=s.replace(old,new)
open(p,'w').write(s)
print("ok")
