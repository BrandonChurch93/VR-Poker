# The row for the mix's tree (B4222 (4)): tests/scene.sal.draw-cost.test.ts. The fifth row's night is read once
# by a function both rows wait on; a sixth row asks the count of whole-man builds over the night.
import sys
p = "tests/scene.sal.draw-cost.test.ts"
s = open(p).read()
head_a = 'describe("the body\'s tree built by itself in a draw (B4187)", () => {\n  const SEED = 2;\n  const IN_ONE_DRAW_AT_MOST = 111;\n  const BY_ITSELF_A_DRAW_AT_MOST = 0.361;\n  const DRAWS_WITH_AT_LEAST = 1_000;\n'
it_a = "  it(`film: on night.first seed ${SEED} the body's tree is built by itself no more than ${IN_ONE_DRAW_AT_MOST} times in one draw and ${BY_ITSELF_A_DRAW_AT_MOST} times a draw over the night`, async () => {\n"
assert s.count(head_a) == 1 and s.count(it_a) == 1
i0 = s.index(head_a); i1 = s.index(it_a); i2 = i1 + len(it_a)
end_a = "    sal.dispose?.();\n    console.log(`THE BODY'S TREE BUILT BY ITSELF"
assert s.count(end_a) == 1
i3 = s.index(end_a)
tail = s[i3:]
body = s[i2:i3]
# the night's read, as it stood, now inside a function; the builds from above are counted beside the others
assert body.count("      if (fromAbove === 0) byItself++;\n") == 1
body = body.replace("      if (fromAbove === 0) byItself++;\n", "      if (fromAbove === 0) byItself++;\n      else above++;\n")
assert body.count("    let byItself = 0;\n") == 1
body = body.replace("    let byItself = 0;\n", "    let byItself = 0;\n    let above = 0;\n")
assert body.count("      byItself = 0;\n      sal.draw(world, f);\n      draws++;\n      all += byItself;\n") == 1
body = body.replace("      byItself = 0;\n      sal.draw(world, f);\n      draws++;\n      all += byItself;\n",
  "      byItself = 0;\n      above = 0;\n      sal.draw(world, f);\n      draws++;\n      all += byItself;\n      aboveAll += above;\n      if (above > aboveMost) {\n        aboveMost = above;\n        aboveMostAt = `tick ${world.tick}`;\n      }\n")
assert body.count("    let mostAt = \"\";\n") == 1
body = body.replace("    let mostAt = \"\";\n", "    let mostAt = \"\";\n    let aboveAll = 0;\n    let aboveMost = 0;\n    let aboveMostAt = \"\";\n")
body = body.replace("    const read = await readTheList();\n    expect(read.linesTimed, \"the list is read: this is the page's night\").toBeGreaterThan(0);\n", "    const read = await readTheList();\n")
body = body.replace('    expect(body.parent, "the body stands under his root").toBe(man.root);\n', '    if (body.parent !== man.root) throw new Error("the body does not stand under his root");\n')
assert "expect(" not in body, [l for l in body.split("\n") if "expect(" in l]
fn = ("""const TREE_SEED = 2;
interface TreeNight {
  said: string; linesTimed: number; draws: number; parents: number;
  /** The body's tree built by itself: in all, the draws with any, the draws with more than 16, the most in one draw. */
  all: number; drawsWith: number; over16: number; most: number; mostAt: string;
  /** The whole man's tree built (the body's as a part of a build from above): in all, the most in one draw. */
  aboveAll: number; aboveMost: number; aboveMostAt: string;
}
let treeNightRead: Promise<TreeNight> | null = null;
/** night.first seed 2 on film, drawn once for the two rows below: the builds of the body's tree, counted by wrapping. */
const treeNight = (): Promise<TreeNight> =>
  (treeNightRead ??= (async (): Promise<TreeNight> => {
    const SEED = TREE_SEED;
""" + body + """    sal.dispose?.();
    return { said: read.said.split(":")[0]!, linesTimed: read.linesTimed, draws, parents, all, drawsWith, over16, most, mostAt, aboveAll, aboveMost, aboveMostAt };
  })());

""")
new_head = 'describe("the body\'s tree built by itself in a draw (B4187)", () => {\n  const SEED = TREE_SEED;\n  const IN_ONE_DRAW_AT_MOST = 111;\n  const BY_ITSELF_A_DRAW_AT_MOST = 0.361;\n  const DRAWS_WITH_AT_LEAST = 1_000;\n'
new_it = it_a + """    const { said, linesTimed, draws, parents, all, drawsWith, over16, most, mostAt } = await treeNight();
    expect(linesTimed, "the list is read: this is the page's night").toBeGreaterThan(0);
"""
tail = tail.replace("    sal.dispose?.();\n", "", 1)
assert tail.count('(${read.said.split(":")[0]})') == 1
tail = tail.replace('(${read.said.split(":")[0]})', "(${said})")
six = open("/tmp/zz/row_mixtree.six.txt").read()
assert tail.rstrip().endswith("}, 300_000);\n});")
s = s[:i0] + fn + new_head + new_it + tail.rstrip() + "\n\n" + six
open(p, "w").write(s)
print("row written")
