# Lays the sound's row "the game alone" (tests/talk.siren.test.ts of b45517e2, commit c9104494) into the JOIN's copy
# of the file, which is kept whole: no line of his is changed but the tuning import, which gains SIREN_SOUND.
import re, subprocess, sys
p = "tests/talk.siren.test.ts"
s = open(p).read()
mine = subprocess.run(["git", "--no-pager", "show", "b45517e2:" + p], capture_output=True, text=True, check=True).stdout
def once(hay, needle):
    assert hay.count(needle) == 1, (needle, hay.count(needle))
a = 'import { describe, expect, test } from "vitest";\n'; once(s, a)
s = s.replace(a, 'import { createHash } from "node:crypto";\n' + a + 'import { startNight } from "../src/capture/worldtake";\n')
a = 'import { config } from "../src/core/config";\n'; once(s, a)
s = s.replace(a, a + 'import type { World } from "../src/core/world";\n')
a = 'import { SIREN_MOMENT, TUNING } from "../src/talk/tuning";\n'; once(s, a)
s = s.replace(a, 'import { SIREN_MOMENT, SIREN_SOUND, TUNING } from "../src/talk/tuning";\n')
# the const, as it stands in mine
m = re.search(r"/\*\*\n \* The chained sha256 of world\.game ALONE.*?\nconst GAME_ALONE[^\n]*\n", mine, re.S); assert m
const = m.group(0)
i = s.index("const STANDING"); j = s.index("\n};\n", i) + len("\n};\n")
s = s[:j] + const + s[j:]
# the test, as it stands in mine
i = mine.index('  test("the game alone:'); j = mine.index("\n  });\n", i) + len("\n  });\n")
row = mine[i:j]
i = s.index('  test("a night in which no siren is due'); j = s.index("\n  });\n", i) + len("\n  });\n")
s = s[:j] + "\n" + row + s[j:]
open(p, "w").write(s)
print("row laid in:", len(const.splitlines()), "lines of the const,", len(row.splitlines()), "lines of the test")
