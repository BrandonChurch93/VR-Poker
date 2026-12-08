import sys
root=sys.argv[1]
p=root+'/src/scenes/table/things.ts'
s=open(p).read()
a='''const edgeList: Thing[] = [];
let edgeRead = false;
'''
assert s.count(a)==1
s=s.replace(a,a+'''// Of those, a piece can come down on the ones whose circle reaches its own: `edgeNear` holds, in the list's
// order, the standing things whose middle lies within the piece's radius, their own and EDGE_NEAR_REACH_M of
// (edgeNearX, edgeNearZ) along x and along z, and a piece of that radius or less within EDGE_NEAR_REACH_M of
// there walks that. A thing left out is farther from the piece than their two radii, so movePiece passes it
// by either way (its test of the two circles), and no test before that one does more than pass a thing by.
const EDGE_NEAR_REACH_M = 0.06;
const edgeNear: Thing[] = [];
let edgeNearX = NaN;
let edgeNearZ = NaN;
let edgeNearR = NaN;
''')
a='''  nearList.length = 0;
  coverList.length = 0;
  edgeList.length = 0;
  edgeRead = false;
};'''
assert s.count(a)==2
s=s.replace(a,'''  nearList.length = 0;
  coverList.length = 0;
  edgeList.length = 0;
  edgeRead = false;
  edgeNear.length = 0;
  edgeNearX = NaN;
  edgeNearZ = NaN;
  edgeNearR = NaN;
};''')
a='''/** The list a falling piece of `self` walks for an edge to come down on: the standing things, while its fall is played ahead; else the list. */
const edgesFor = (list: readonly Thing[], self: Thing): readonly Thing[] => {
  if (self !== nearOf || list !== nearFrom) return list;'''
assert s.count(a)==1
s=s.replace(a,'''/**
 * The list a falling piece of `self`, `r` wide at (x, z), walks for an edge to come down on: the standing
 * things near it, while its fall is played ahead; else the list.
 */
const edgesFor = (list: readonly Thing[], self: Thing, x: number, z: number, r: number): readonly Thing[] => {
  if (self !== nearOf || list !== nearFrom) return list;''')
a='''    edgeRead = true;
  }
  return edgeList;
};'''
assert s.count(a)==1
s=s.replace(a,'''    edgeRead = true;
  }
  // A place or a radius that is not a number is held against every standing thing, as before.
  if (!Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(r)) return edgeList;
  if (!(Math.abs(x - edgeNearX) <= EDGE_NEAR_REACH_M && Math.abs(z - edgeNearZ) <= EDGE_NEAR_REACH_M && r <= edgeNearR)) {
    // Read anew about this place, from the standing things (counted as one walk of them).
    PILE_TALLY.edgeWalks++;
    PILE_TALLY.edgeThings += edgeList.length;
    edgeNearX = x;
    edgeNearZ = z;
    edgeNearR = r;
    edgeNear.length = 0;
    for (let i = 0; i < edgeList.length; i++) {
      const g = edgeList[i];
      const most = r + radiusOf(g) + EDGE_NEAR_REACH_M + 1e-9;
      if (Math.abs(g.p[0] - x) <= most && Math.abs(g.p[2] - z) <= most) edgeNear.push(g);
    }
  }
  return edgeNear;
};''')
a='''    const list = nearOf === null ? things.list : edgesFor(things.list, t);'''
assert s.count(a)==1
s=s.replace(a,'''    const list = nearOf === null ? things.list : edgesFor(things.list, t, x, z, r);''')
open(p,'w').write(s)
