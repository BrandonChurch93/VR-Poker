import sys
p='tests/world.donnie.mouthpage.test.ts'; t=open(p).read(); n=0
def rep(a,b,count=1):
    global t,n
    c=t.count(a)
    if c!=count: print('MISS',c,'for',a[:90]); sys.exit(1)
    t=t.replace(a,b); n+=1
rep("""        const tooth = (x: number, y: number): boolean => lum(mask, x, y) > 127;
        const { x0, y0, x1, y1 } = a.box;
        let yMin = 1e9, yMax = -1;
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (tooth(x, y)) { yMin = Math.min(yMin, y); yMax = Math.max(yMax, y); }
        const yMid = (yMin + yMax) >> 1;
""","""        const { x0, y0, x1, y1 } = a.box;
        // (11) the mend (B3495 (3)): the outline takes only the px that hang together, by their sides, with his upper row. Of the pieces of px over
        // Lum 127 of the outline picture inside the box, the row is the one holding the most px that a draw of his head made (px not the same in the
        // outline picture and in the parts' picture: his upper teeth, white then yellow). Every column of that piece counts.
        const bw = x1 - x0;
        const pieceOf = new Int32Array(bw * (y1 - y0));
        const own = (x: number, y: number): boolean => { const i = (y * WW + x) * 4; return Math.abs(mask[i]! - partsPic[i]!) > a.stray || Math.abs(mask[i + 1]! - partsPic[i + 1]!) > a.stray || Math.abs(mask[i + 2]! - partsPic[i + 2]!) > a.stray; };
        let pieces = 0, rowPiece = 0, rowOwn = -1, rowPx = 0, overPx = 0, ownPx = 0;
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
          if (pieceOf[(y - y0) * bw + (x - x0)] || lum(mask, x, y) <= 127) continue;
          pieces++; pieceOf[(y - y0) * bw + (x - x0)] = pieces;
          let nOwn = 0, nPx = 0; const stack = [x, y];
          while (stack.length) {
            const py = stack.pop()!, px = stack.pop()!; nPx++; if (own(px, py)) nOwn++;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
              const nx = px + dx, ny = py + dy;
              if (nx < x0 || nx >= x1 || ny < y0 || ny >= y1 || pieceOf[(ny - y0) * bw + (nx - x0)] || lum(mask, nx, ny) <= 127) continue;
              pieceOf[(ny - y0) * bw + (nx - x0)] = pieces; stack.push(nx, ny);
            }
          }
          overPx += nPx; ownPx += nOwn;
          if (nOwn > rowOwn) { rowOwn = nOwn; rowPiece = pieces; rowPx = nPx; }
        }
        const tooth = (x: number, y: number): boolean => rowPiece > 0 && pieceOf[(y - y0) * bw + (x - x0)] === rowPiece;
        // no bar: what the outline leaves out, and how much of it a draw of his head made (a tooth standing apart from the row would be counted here)
        const leftOut = { px: overPx - rowPx, own: ownPx - Math.max(0, rowOwn), pieces: Math.max(0, pieces - 1) };
""")
rep("""          if (top < 0 || top > yMid) continue;""","""          if (top < 0) continue;""")
rep("""meshesSwapped, shapesSet, eye: eyeSaid, turnDegrees: turnSaid, stray: { px: 0, columns: 0, first: 0, last: 0 } };""","""meshesSwapped, shapesSet, eye: eyeSaid, turnDegrees: turnSaid, stray: { px: 0, columns: 0, first: 0, last: 0 }, leftOut };""")
rep("""          eye: eyeSaid, turnDegrees: turnSaid, stray,
        };""","""          eye: eyeSaid, turnDegrees: turnSaid, stray, leftOut,
        };""")
rep("""  stray: { px: number; columns: number; first: number; last: number };
}""","""  stray: { px: number; columns: number; first: number; last: number };
  /** (11), no bar: the px over the outline picture's cut inside the box that the outline leaves out, how many of them a draw of his head made, in how many pieces. */
  leftOut: { px: number; own: number; pieces: number };
}""")
rep("""(his upper teeth white, then yellow). Red on this commit; the mend is the next.""","""(his upper teeth white, then yellow). Red on the commit that brought it (the row file's own log names it).
//     THE MEND (the lead's word in B3495 (3), given once the px were named and the row seen red): the outline takes
//     only the px that hang together, by their sides, with his upper row. Of the pieces of px over Lum 127 of the
//     outline picture inside the box, the row is the piece holding the most px that a draw of his head made (not the
//     same in the two pictures). Every column of that piece counts; the old rule, which left out a column whose first
//     px over the cut stood under the middle of all such px in the box, goes with it, since it stood on the same px
//     the room could add to. No bar is moved. What the outline leaves out is printed with no bar: px, pieces, and how
//     many of those px a draw of his head made (a tooth standing apart from the row would show there).""")
rep("""(bar ${STRAY_BAR}; each channel within ${STRAY_WITHIN} between the outline picture and the parts' picture)`);""","""(bar ${STRAY_BAR}; each channel within ${STRAY_WITHIN} between the outline picture and the parts' picture); no bar: the outline leaves out ${r.leftOut.px} px over the cut in ${r.leftOut.pieces} other pieces of the box, ${r.leftOut.own} of them a draw of his head's`);""")
rep("""(s) => `the outline's px outside his head ${s.stray.px} px in ${s.stray.columns} columns, of ${s.outlinePx} px in ${s.columns} columns on x ${s.first - BOX.x0} to ${s.last - BOX.x0}`);""","""(s) => `the outline's px outside his head ${s.stray.px} px in ${s.stray.columns} columns, of ${s.outlinePx} px in ${s.columns} columns on x ${s.first - BOX.x0} to ${s.last - BOX.x0}; left out ${s.leftOut.px} px in ${s.leftOut.pieces} pieces, ${s.leftOut.own} of them a draw of his head's`);""")
open(p,'w').write(t); print('ok',n)
