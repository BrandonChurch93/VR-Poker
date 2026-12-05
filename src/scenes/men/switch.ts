// WHO DRAWS A BUILT MAN'S HELD CARDS AND HIS GLASS (the lead's rulings B505 and B510, Dec 5, 2026).
// The table's cards are the hand and the table's glass is the glass; a man's own one-mesh fan and his own glass
// stay for the men's own proofs where no table is. Off: each man draws his own (as before). On: the table draws
// them at the holds src/scenes/men/holds.ts gives, and the men's scenes draw none. The table's builder turns each
// on in the commit that carries the things to the holds, so that no frame has two or none.
// Nothing is imported here: the men's heavy files and the table's both read it.
let fans = false;
let glasses = false;

/** True: the table draws each built man's fan of cards at his left hold; his own fan mesh is not drawn. */
export const tableDrawsFans = (): boolean => fans;
export const setTableDrawsFans = (on: boolean): void => {
  fans = on;
};

/** True: the table's glass is carried in each built man's sip; his own glass is not drawn. */
export const tableDrawsGlasses = (): boolean => glasses;
export const setTableDrawsGlasses = (on: boolean): void => {
  glasses = on;
};
