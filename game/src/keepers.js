// The three keepers of the night archive and the intents they telegraph.
// Every intent is shown a full turn ahead, so the duel is about reading
// the keeper and answering with the right suit, never about guessing.

export const KEEPERS = [
  {
    name: 'Pell the Page',
    title: 'Keeper of the First Shelf',
    hp: 34,
    robe: '#3f6d4e', trim: '#ffd98f', skin: '#f2c99a', hat: 'cap',
    handSize: 4,
    moves: [
      { kind: 'strike', value: 7 },
      { kind: 'strike', value: 9 },
      { kind: 'guard', value: 10 },
      { kind: 'drain', value: 6 },
      { kind: 'hex', value: 1 },
      { kind: 'strike', value: 8 },
    ],
    taunt: 'Mind the margins, clerk. I wrote them.',
    yieldLine: 'Pell bows and stamps your ledger: FIRST SHELF CLEAR.',
  },
  {
    name: 'Madame Vesper',
    title: 'Keeper of the Bell Tower',
    hp: 48,
    robe: '#5b3a8a', trim: '#ffb8d9', skin: '#e8b48f', hat: 'veil',
    handSize: 5,
    moves: [
      { kind: 'strike', value: 10 },
      { kind: 'heavy', value: 15 },
      { kind: 'guard', value: 14 },
      { kind: 'drain', value: 8 },
      { kind: 'rage', value: 2 },
      { kind: 'hex', value: 1 },
      { kind: 'strike', value: 11 },
    ],
    taunt: 'The bell has tolled for better clerks than you.',
    yieldLine: 'Madame Vesper rings once, softly: SECOND SHELF CLEAR.',
  },
  {
    name: 'The Archivist',
    title: 'Keeper of the Last Ledger',
    hp: 62,
    robe: '#7a2436', trim: '#ffd98f', skin: '#d9a878', hat: 'crown',
    handSize: 6,
    moves: [
      { kind: 'strike', value: 12 },
      { kind: 'heavy', value: 18 },
      { kind: 'guard', value: 16 },
      { kind: 'drain', value: 10 },
      { kind: 'rage', value: 3 },
      { kind: 'hex', value: 2 },
      { kind: 'strike', value: 14 },
      { kind: 'heavy', value: 16 },
    ],
    taunt: 'Every name is written here. Yours is being inked.',
    yieldLine: 'The Archivist closes the last ledger. The balance is yours.',
  },
];

export const INTENT_FACE = {
  strike: { icon: '⚔', verb: 'Strike', hint: 'Block it, weaken it, or race it.' },
  heavy: { icon: '⚔', verb: 'Heavy blow', hint: 'A big hit is coming. Wall up or finish first.' },
  guard: { icon: '⬢', verb: 'Guard', hint: 'The keeper walls up. Set up your Chain instead.' },
  drain: { icon: '♥', verb: 'Drain', hint: 'It hurts you and mends the keeper.' },
  rage: { icon: '▲', verb: 'Stoke rage', hint: 'Future strikes hit harder. End it soon.' },
  hex: { icon: '≋', verb: 'Soak pages', hint: 'Soggy Pages will clog your discard pile.' },
};

// Draw the next intent from the keeper's shuffled bag of moves, never
// repeating a heavy blow twice in a row.
export function drawIntent(rng, keeper, bag, lastKind) {
  if (!bag || bag.length === 0) {
    bag = keeper.moves.slice();
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = bag[i]; bag[i] = bag[j]; bag[j] = tmp;
    }
  }
  let move = bag.pop();
  if (move.kind === 'heavy' && lastKind === 'heavy' && bag.length > 0) {
    const other = bag.pop();
    bag.unshift(move);
    move = other;
  }
  return { move, bag };
}

export function describeIntent(intent, strength, weak) {
  const face = INTENT_FACE[intent.kind];
  let value = intent.value;
  if (intent.kind === 'strike' || intent.kind === 'heavy' || intent.kind === 'drain') {
    value = Math.max(0, value + strength - weak * 3);
  }
  const suffix = intent.kind === 'rage' ? ' +' + value + ' strength'
    : intent.kind === 'hex' ? ' ×' + value
    : ' ' + value;
  return { icon: face.icon, label: face.verb + suffix, hint: face.hint, value };
}
