# B3783 (3)(c): the want takes the whole moment's lines.
p='/home/user/workspace/VR-Poker/src/sound/player.ts'; s=open(p).read()
i=s.index(''' * THE LATER LINES OF A ROW OF THE TALK (the lead's B3771 (2)).'''); j=s.index('''export const createPlayer = (''')
new=''' * THE LINES OF A ROW OF THE TALK (the lead's B3771 (2), B3783 (3)(c)). A row is a moment (script/moments.json); the
 * talk tells of a line on the tick it starts and no sooner, so a line whose file is not decoded is held. While a
 * line of a row is speaking, the WHOLE row's other lines are asked of the loader, whatever the row's play, so
 * they are decoded before they start. (The first build asked by the row's play: a sequence's lines after it, a
 * pick's answers, a who's answers and the other men's lines. The lead ruled the whole row.)
 * An entry of kind "cue" or "sound" is named too: each is a voice file on the list (B2.r01, D2.106). It names
 * entries only: which of them the talk says, it says itself; the loader asks for none that has no file.
 */
export const laterLinesOfRow = (momentId: string, lineId: string): string[] => {
  const m = MOMENT.get(momentId);
  if (!m) return [];
  return m.entries.filter((e) => e.id !== lineId).map((e) => e.id);
};

'''
s=s[:i]+new+s[j:]
open(p,'w').write(s)
