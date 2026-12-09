p='src/sound/loader.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
rep('''  return { stage: "button", rank: row.order <= 1 ? 0 : row.order === 2 ? 2 : 3 };
};''','''  const rank = row.order <= 1 ? 0 : row.order === 2 ? 2 : 3;
  return rank > 0 && playedAhead.has(id) ? { stage: "button", rank, ahead: true } : { stage: "button", rank };
};''')
rep('''    const jobs: (Job & { n: number })[] = [];
    let n = 0;''','''    const jobs: (Job & { n: number; place: number })[] = [];
    let n = 0;''')
rep('''      const { stage, rank } = item.firstLoad === false && own.stage === "button" ? { stage: "night" as Stage, rank: AFTER_BUTTON_RANK } : own;
      item.pieces.forEach((piece: Piece, i: number) => {
        state.set(keyOf(id, i), "waiting");
        jobs.push({ id, piece: i, file: piece.file, rank, stage, n: n++ });
      });
    }
    jobs.sort((a, b) => a.rank - b.rank || a.n - b.n);''','''      const { stage, rank } = item.firstLoad === false && own.stage === "button" ? { stage: "night" as Stage, rank: AFTER_BUTTON_RANK } : own;
      // A played sound of rank 2 or 3 goes between the beds and the first night's lines (PLAYED_AHEAD).
      const place = stage === "button" && own.ahead ? AHEAD_PLACE : rank;
      item.pieces.forEach((piece: Piece, i: number) => {
        state.set(keyOf(id, i), "waiting");
        jobs.push({ id, piece: i, file: piece.file, rank, stage, n: n++, place });
      });
    }
    jobs.sort((a, b) => a.place - b.place || a.rank - b.rank || a.n - b.n);''')
rep('''/** The rank of an item the list keeps out of the first load: after every rank of the button's share. */
const AFTER_BUTTON_RANK = 4;''','''/** The rank of an item the list keeps out of the first load: after every rank of the button's share. */
const AFTER_BUTTON_RANK = 4;
/** Where a sound of PLAYED_AHEAD stands in the order: after rank 0 (the beds), before rank 1 (the first night's lines). */
const AHEAD_PLACE = 0.5;''')
rep('''//    A sound that is asked for (the player comes to play it) while it still waits its place in the''','''//    The game's own sounds that a line of the code plays (PLAYED_AHEAD: the cards, the money, the street)
//    go ahead of the first night's lines, after the beds: a sound that is due before its file is asked
//    for is not heard, and a line that is not loaded is passed over for another (the lead's B2484 (2)).
//    A sound that is asked for (the player comes to play it) while it still waits its place in the''')
open(p,'w').write(s); print('order applied')
