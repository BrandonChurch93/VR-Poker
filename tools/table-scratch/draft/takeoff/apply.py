import shutil
R='/home/user/workspace/VR-Poker/'
shutil.copy('/tmp/draft/takeoff/takeoff.ts', R+'src/scenes/table/takeoff.ts')
shutil.copy('/tmp/draft/takeoff/table.takeoff.test.ts', R+'tests/table.takeoff.test.ts')
def sub(path, old, new, count=1):
    s=open(R+path).read()
    assert s.count(old)==count, (path, old, s.count(old))
    open(R+path,'w').write(s.replace(old,new))
sub('src/scenes/table/index.ts','export * from "./ahead";','export * from "./ahead";\nexport * from "./takeoff";')
sub('src/scenes/table/index.ts','import { stepBought } from "./bought";','import { stepBought } from "./bought";\nimport { stepTakenOff } from "./takeoff";')
sub('src/scenes/table/index.ts','    stepBought(world, safeTick, clock);\n','    stepBought(world, safeTick, clock);\n    // The thing the shop named for Sal to take off the table by hand (takeoff.ts; B930, 2): his from the touch, before the hands of this tick.\n    stepTakenOff(things, world.shop?.takeOff, safeTick);\n')
sub('src/scenes/table/cards.ts','    // A way of letgo.ts is stepped there (stepGoWays), by its own count.\n    if (typeof t.data.goN === "number") continue;\n','    // A way of letgo.ts is stepped there (stepGoWays), by its own count; a way off the table in Sal\'s hand in takeoff.ts (stepTakenOff).\n    if (typeof t.data.goN === "number" || typeof t.data.takeSince === "number") continue;\n')
sub('src/scenes/table/queries.ts','    if (!inPlayersFan && !(isFree(t) || (t.data.path && t.where === "air"))) continue;\n','    if (!inPlayersFan && !(isFree(t) || (t.data.path && t.where === "air"))) continue;\n    // A thing Sal is taking off the table is his from the touch (takeoff.ts; B930, 2): no hand takes it.\n    if (typeof t.data.takeSince === "number") continue;\n')
sub('src/scenes/table/queries.ts','  if (!t || t.where === "away" || t.where === "man") return false;\n  if (isCard(t)) {\n    if (spotOf(t) === "fan") pinchOut','  if (!t || t.where === "away" || t.where === "man" || typeof t.data.takeSince === "number") return false;\n  if (isCard(t)) {\n    if (spotOf(t) === "fan") pinchOut')
print('applied')
