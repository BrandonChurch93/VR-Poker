p='tools/clip.mjs'
s=open(p).read()
def rep(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:80])
    s=s.replace(old,new)
rep('[--captions] [--sounds DIR]','[--captions | --no-captions] [--sounds DIR]',2)
rep('switches: ["captions", ','switches: ["captions", "no-captions", ')
rep('''const frameName = (i) =>''','''/** What was asked of the page's in-world words: "on" (--captions), "off" (--no-captions) or null (neither: the page's own switch stands). */
export const captionsAskedOf = (o) => {
  if (o.captions && o["no-captions"]) throw new Error("Give one of --captions and --no-captions, not both.");
  return o.captions ? "on" : o["no-captions"] ? "off" : null;
};

/**
 * What the record says of the page's in-world words (the lead's B1730 (1)). Before this the record's field was
 * the tool's own --captions switch, which only turns the page's switch on: a take drawn with the plates in the
 * frame was recorded captions: false (MEASURED: Sal, D2.10, frames 76 to 104, a plate's dark lower edge across
 * the top). Now it is read at the draw: `pageFirst` and `pageLast` are window.vrPoker.info().captions just after
 * the clip's first and last frames were drawn (the switch a frame is drawn with), `take` the take's own switch
 * (its field captions: the world's ui.captionsOn when it was made; null where the take does not say). A plate is
 * drawn where a man speaks while both are on (src/ui/words3d.ts). Pure.
 */
export const captionsRecordOf = ({ asked = null, pageFirst, pageLast, take = null }) => {
  const read = typeof pageFirst === "boolean" || typeof pageLast === "boolean";
  const page = read ? pageFirst === true || pageLast === true : asked === "on";
  return {
    captions: page && take !== false,
    captionsRead: {
      what: read
        ? "MEASURED by the recorder: window.vrPoker.info().captions just after the clip's first and last frames were drawn (the page's switch a frame is drawn with), and the take's own switch (its field captions). true: the plates of the page's words are drawn wherever a man speaks in the clip. It reads the switches, not which frames hold a plate."
        : "NOT READ: the page gave no switch; this is what the command asked, and the take's own switch.",
      asked,
      pageFirst: typeof pageFirst === "boolean" ? pageFirst : null,
      pageLast: typeof pageLast === "boolean" ? pageLast : null,
      take: typeof take === "boolean" ? take : null,
    },
  };
};

const frameName = (i) =>''')
rep('''${o.captions ? ".captions" : ""}.f${from}''','''${o.captions ? ".captions" : o["no-captions"] ? ".nocaptions" : ""}.f${from}''')
rep('''captions: !!o.captions, from, ''','''captions: !!o.captions, ...(captionsAskedOf(o) === "off" ? { captionsOff: true } : {}), from, ''')
rep('''    if (o.captions) await page.evaluate(() => window.vrPoker.setCaptions(true));
''','''    if (o.captions) await page.evaluate(() => window.vrPoker.setCaptions(true));
    // --no-captions (B1730 (1)): the page's own switch off before any frame is drawn, so no plate of its words lies in a frame.
    if (o["no-captions"]) await page.evaluate(() => window.vrPoker.setCaptions(false));
''')
rep('''            return i.standInUnits ?? i.standIns;
          });
        }
        if (frameIdx === plan.from + plan.frames - 1) {''','''            return i.standInUnits ?? i.standIns;
          });
          state.captionsFirst = await page.evaluate(() => window.vrPoker.info().captions);
        }
        if (frameIdx === plan.from + plan.frames - 1) {
          state.captionsLast = await page.evaluate(() => window.vrPoker.info().captions);''')
rep('''captions: !!o.captions, from: plan.from,''','''...captionsRecordOf({ asked: captionsAskedOf(o), pageFirst: state.captionsFirst ?? endInfo.captions, pageLast: state.captionsLast ?? endInfo.captions, take: typeof take.captions === "boolean" ? take.captions : null }), from: plan.from,''')
open(p,'w').write(s)
