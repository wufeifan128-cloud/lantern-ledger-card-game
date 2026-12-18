// The card catalog: four suits of the night archive, told apart by colour AND shape.
// Ember burns, Tide mends and draws, Gale is quick oil, Stone is the wall.

export const SUITS = {
  ember: {
    name: 'EMBER', color: '#d84a26', soft: '#ffe3d6',
    blurb: 'Ember — raw damage',
    path: 'M32 4 C40 18 52 24 52 40 a20 20 0 1 1 -40 0 C12 26 24 18 32 4 Z M32 30 c5 7 10 10 10 17 a10 10 0 1 1 -20 0 c0-7 5-10 10-17 Z',
  },
  tide: {
    name: 'TIDE', color: '#2470c9', soft: '#dceeff',
    blurb: 'Tide — block, mend, draw',
    path: 'M32 3 C40 18 54 30 54 44 a22 20 0 1 1 -44 0 C10 30 24 18 32 3 Z M22 46 a10 9 0 0 0 10 9 a10 9 0 0 1 -10-9 Z',
  },
  gale: {
    name: 'GALE', color: '#1d9e6c', soft: '#dcf7e9',
    blurb: 'Gale — oil and extra pages',
    path: 'M10 22 h30 a10 10 0 1 0 -10-12 M6 36 h40 a10 10 0 1 1 -10 12 M14 50 h22',
    stroke: true,
  },
  stone: {
    name: 'STONE', color: '#b07d1e', soft: '#f7ecd2',
    blurb: 'Stone — the heavy wall',
    path: 'M32 4 L56 26 L46 58 H18 L8 26 Z M32 4 L24 26 L32 58 L40 26 Z M8 26 H56',
  },
  wild: {
    name: 'LANTERN', color: '#8a4fd0', soft: '#efe2ff',
    blurb: 'Lantern — wild, feeds any chain',
    path: 'M26 6 h12 M24 12 h16 l4 34 h-24 Z M32 22 c6 8 10 12 10 19 a10 10 0 1 1 -20 0 c0-7 4-11 10-19 Z M20 54 h24',
  },
  curse: {
    name: 'SOGGY', color: '#5a6274', soft: '#e4e7ee',
    blurb: 'A page the keeper soaked',
    path: 'M16 8 h24 l10 10 v38 H16 Z M40 8 v10 h10 M24 32 c4-4 8 4 12 0 M24 42 c4-4 8 4 12 0',
    stroke: true,
  },
};

// kind drives the engine; value is the headline number printed on the card.
export const CARD_CATALOG = {
  'spark-jab':      { name: 'Spark Jab',      suit: 'ember', cost: 1, kind: 'damage', value: 6,  text: 'Deal 6 damage.' },
  'cinder-arc':     { name: 'Cinder Arc',     suit: 'ember', cost: 2, kind: 'damage', value: 11, text: 'Deal 11 damage.' },
  'pyre-ledger':    { name: 'Pyre Ledger',    suit: 'ember', cost: 3, kind: 'damage', value: 17, text: 'Deal 17 damage. The page burns bright.' },
  'kindle-wick':    { name: 'Kindle the Wick', suit: 'ember', cost: 0, kind: 'kindle', value: 3, text: 'Deal 3. If your Chain is 2+, gain 1 oil.' },
  'ripple-guard':   { name: 'Ripple Guard',   suit: 'tide',  cost: 1, kind: 'block',  value: 8,  text: 'Gain 8 block.' },
  'deep-current':   { name: 'Deep Current',   suit: 'tide',  cost: 2, kind: 'draw-block', value: 4, text: 'Draw 2 pages. Gain 4 block.' },
  'mend-wick':      { name: 'Mend the Wick',  suit: 'tide',  cost: 2, kind: 'heal',   value: 7,  text: 'Heal 7. Trim, do not snuff.' },
  'undertow':       { name: 'Undertow',       suit: 'tide',  cost: 2, kind: 'weaken', value: 6,  text: 'Deal 6. Keeper\'s next intent hits for 3 less.' },
  'quick-trim':     { name: 'Quick Trim',     suit: 'gale',  cost: 0, kind: 'damage-draw', value: 3, text: 'Deal 3. Draw 1 page.' },
  'crosswind':      { name: 'Crosswind',      suit: 'gale',  cost: 1, kind: 'oil-draw', value: 1, text: 'Gain 1 oil. Draw 1 page.' },
  'storm-quill':    { name: 'Storm Quill',    suit: 'gale',  cost: 2, kind: 'double-hit', value: 4, text: 'Deal 4 damage twice. Chain feeds both strokes.' },
  'zephyr-step':    { name: 'Zephyr Step',    suit: 'gale',  cost: 1, kind: 'block-draw', value: 6, text: 'Gain 6 block. Draw 1 page.' },
  'granite-margin': { name: 'Granite Margin', suit: 'stone', cost: 1, kind: 'block',  value: 10, text: 'Gain 10 block.' },
  'quarry-slam':    { name: 'Quarry Slam',    suit: 'stone', cost: 2, kind: 'damage-block', value: 8, text: 'Deal 8. Gain 5 block.' },
  'vault-seal':     { name: 'Vault Seal',     suit: 'stone', cost: 2, kind: 'block',  value: 15, text: 'Gain 15 block.' },
  'cornerstone':    { name: 'Cornerstone',    suit: 'stone', cost: 3, kind: 'block-heal', value: 16, text: 'Gain 16 block. Heal 4.' },
  'lantern-oath':   { name: 'Lantern Oath',   suit: 'wild',  cost: 2, kind: 'oath',   value: 7,  text: 'Wild suit: continues any Chain. Deal 7, gain 7 block.', rare: true },
  'ink-storm':      { name: 'Ink Storm',      suit: 'ember', cost: 3, kind: 'chain-blast', value: 5, text: 'Deal 5 + 4 per Chain link. A storm of wet ink.', rare: true },
  'gilded-margin':  { name: 'Gilded Margin',  suit: 'stone', cost: 2, kind: 'block-draw', value: 12, text: 'Gain 12 block. Draw 1 page.', rare: true },
  'phoenix-ink':    { name: 'Phoenix Ink',    suit: 'tide',  cost: 3, kind: 'heal-damage', value: 10, text: 'Heal 10. Deal 8 damage.', rare: true },
  'tempest-ledger': { name: 'Tempest Ledger', suit: 'gale',  cost: 3, kind: 'damage-draw2', value: 9, text: 'Deal 9. Draw 2 pages.', rare: true },
  'soggy-page':     { name: 'Soggy Page',     suit: 'curse', cost: 1, kind: 'curse',  value: 0,  text: 'Soaked by the keeper. Pay 1 oil to wring it out and draw 1. Then it is gone.' },
};

export const STARTER_DECK = [
  'spark-jab', 'spark-jab', 'spark-jab', 'spark-jab',
  'ripple-guard', 'ripple-guard', 'ripple-guard', 'ripple-guard',
  'cinder-arc', 'cinder-arc', 'granite-margin', 'granite-margin',
  'quick-trim', 'quick-trim', 'deep-current', 'mend-wick',
  'crosswind', 'quarry-slam', 'vault-seal', 'undertow',
];

// Offered three at a time after each keeper yields; the deck you finish with
// is the deck you built.
export const REWARD_POOL = [
  'pyre-ledger', 'kindle-wick', 'storm-quill', 'zephyr-step', 'cornerstone',
  'lantern-oath', 'ink-storm', 'gilded-margin', 'phoenix-ink', 'tempest-ledger',
  'cinder-arc', 'vault-seal', 'deep-current', 'undertow',
];

export function cardDef(id) {
  return CARD_CATALOG[id];
}

export function suitIconSvg(suitKey, sizeClass) {
  const suit = SUITS[suitKey];
  const fill = suit.stroke ? 'none' : suit.color;
  const stroke = suit.stroke ? suit.color : 'rgba(0,0,0,0.18)';
  const width = suit.stroke ? 5 : 1.6;
  return '<svg class="' + (sizeClass || '') + '" viewBox="0 0 64 64" aria-hidden="true">'
    + '<path d="' + suit.path + '" fill="' + fill + '" stroke="' + stroke
    + '" stroke-width="' + width + '" stroke-linejoin="round" stroke-linecap="round"/></svg>';
}
