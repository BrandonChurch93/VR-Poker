# mend_salfan.py <cards.ts>: B5897 (4), the one mend: in salFanUp the way stands on the tick he starts to lay his fan down.
import sys
p = sys.argv[1]
s = open(p).read()
a = " * tick it goes 1 / FAN_WAY_TICKS toward where `salLaysCardsDown` has it, the tick it changes included. From his\n"
b = (" * tick it goes 1 / FAN_WAY_TICKS toward where `salLaysCardsDown` has it; the tick he starts to lay it down it\n"
     " * stands, since his body steps into the new action on that tick and the world's own way takes no step of its\n"
     " * own on such a tick either (`stepFanWays`): the card goes with his hand alone there (the lead's B5897, Dec 10,\n"
     " * 2026: with both on one tick two cards of seed 2's night stepped 60.5 and 60.1 mm). The tick he takes it up is\n"
     " * included, as before. From his\n")
assert s.count(a) == 1
s = s.replace(a, b)
c = "  for (let ago = downs.length - 2; ago >= 0; ago -= 1) up = downs[ago] ? Math.max(0, up - 1 / FAN_WAY_TICKS) : Math.min(1, up + 1 / FAN_WAY_TICKS);\n"
d = ("  for (let ago = downs.length - 2; ago >= 0; ago -= 1) {\n"
     "    if (downs[ago] && !downs[ago + 1]) continue;\n"
     "    up = downs[ago] ? Math.max(0, up - 1 / FAN_WAY_TICKS) : Math.min(1, up + 1 / FAN_WAY_TICKS);\n"
     "  }\n")
assert s.count(c) == 1
s = s.replace(c, d)
open(p, "w").write(s)
