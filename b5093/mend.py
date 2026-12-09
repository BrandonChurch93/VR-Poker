# B5093 (3): the mend, two files. Applied in the tree only after the rows are read red and the bars are mailed.
import sys
root = sys.argv[1]
def rep(path, a, b):
    s = open(root + path).read()
    assert s.count(a) == 1, (path, s.count(a), a[:60])
    open(root + path, 'w').write(s.replace(a, b))
rep('/src/capture/api.ts', '''      view = name;
      draw(currentTick(), name === "eyes" ? null : name);
      return o.canvas.toDataURL("image/png");
    },''', '''      view = name;
      // B5093 (3): a frame that is not drawn is not handed on as a picture. A draw asked while the context is lost
      // draws nothing (three's render returns at once), and a context lost in the middle of a draw leaves a canvas
      // that is not the frame; the canvas would still give a PNG. So the call throws, with the frame's number, and
      // returns none. A draw of 0 calls throws as well: every still ends in the grade's quad drawn to the canvas
      // (src/core/sampler.ts), so a drawn still holds 1 call at the least. No second try and no wait here.
      const lostNow = () => renderer.getContext().isContextLost();
      if (lostNow()) throw new Error(`still(): frame ${frameIndex} is not drawn: the WebGL context is lost. No picture is returned.`);
      draw(currentTick(), name === "eyes" ? null : name);
      if (lostNow()) throw new Error(`still(): frame ${frameIndex} is not drawn whole: the WebGL context was lost during its draw. No picture is returned.`);
      if (last.calls === 0) throw new Error(`still(): frame ${frameIndex} is not drawn: its draw made 0 draw calls. No picture is returned.`);
      return o.canvas.toDataURL("image/png");
    },''')
rep('/tools/clip.mjs', '''/** What must be the same for a finished chunk to be used again. */''', '''/**
 * One frame of a clip, as the page's PNG data address: the recorder's ONE call of the page's still() (B5093 (3)).
 * The page throws when it cannot draw the frame asked (its context lost before or during the draw, or a draw of no
 * calls). The clip stops there: the frame is named, no file is written for it, nothing is tried again and nothing
 * is waited for.
 */
export const stillOf = async (page, view, i) => {
  try {
    return await page.evaluate(({ view, i }) => window.vrPoker.still(view, i), { view, i });
  } catch (e) {
    throw new Error(`frame ${i} is not drawn and no file is written for it: ${String(e?.message ?? e).split("\\n")[0].trim()}`);
  }
};

/** What must be the same for a finished chunk to be used again. */''')
rep('/tools/clip.mjs', '''    const draw = async (i) => pngOf(await page.evaluate(({ view, i }) => window.vrPoker.still(view, i), { view, i }));''',
'''    const draw = async (i) => pngOf(await stillOf(page, view, i));''')
