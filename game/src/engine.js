// The duel engine: pure rules, no DOM. Every action returns a list of
// events so the renderer can float numbers, shake the table and sing.
//
// The two combo systems that make each hand a decision:
//   Chain    — play same-suit cards back to back; each link past the first
//              adds +1 power to damage, block and healing.
//   Balanced — touch three different suits in one turn and the ledger
//              balances: +1 oil, draw a page, bonus points. Once per turn.
// Chasing a long Chain and balancing the ledger pull in opposite
// directions, and the keeper's telegraphed intent decides which is right.

import { makeRng, shuffleInPlace, pickDistinct } from './rng.js';
import { CARD_CATALOG, STARTER_DECK, REWARD_POOL, cardDef } from './cards.js';
import { KEEPERS, drawIntent } from './keepers.js';

export const DIFFICULTIES = {
  cozy: { label: 'Cozy', keeperHp: 0.85, keeperHit: 0.75, playerHp: 48 },
  standard: { label: 'Standard', keeperHp: 1, keeperHit: 1, playerHp: 42 },
  brutal: { label: 'Brutal', keeperHp: 1.2, keeperHit: 1.3, playerHp: 38 },
};

let nextUid = 1;
function makeInstance(id) {
  return { uid: nextUid++, id };
}

export function createRun(seed, difficultyKey) {
  const difficulty = DIFFICULTIES[difficultyKey] || DIFFICULTIES.standard;
  const state = {
    seed, difficultyKey: difficultyKey || 'standard', difficulty,
    rng: makeRng(seed),
    screen: 'title', // title | battle | reward | win | loss
    level: 0,
    score: 0,
    deckList: STARTER_DECK.slice(),
    player: { hp: difficulty.playerHp, maxHp: difficulty.playerHp, block: 0, energy: 3, maxEnergy: 3 },
    enemy: null,
    hand: [], drawPile: [], discardPile: [],
    chain: { suit: null, count: 0 },
    suitsThisTurn: [],
    balancedDone: false,
    turn: 1,
    weak: 0,
    busy: false,
    log: 'The keeper opens the ledger…',
    rewardChoices: [],
    stats: { dealt: 0, taken: 0, blocked: 0, cardsPlayed: 0, maxChain: 0, balanced: 0, turns: 0 },
  };
  return state;
}

export function startBattle(state, level) {
  const keeper = KEEPERS[level];
  state.level = level;
  state.screen = 'battle';
  state.turn = 1;
  state.weak = 0;
  state.player.block = 0;
  state.player.energy = state.player.maxEnergy;
  const hp = Math.round(keeper.hp * state.difficulty.keeperHp);
  state.enemy = {
    keeper, hp, maxHp: hp, block: 0, strength: 0,
    intent: null, intentBag: [], lastIntentKind: null,
  };
  state.drawPile = shuffleInPlace(state.rng, state.deckList.map(makeInstance));
  state.discardPile = [];
  state.hand = [];
  resetChain(state);
  rollIntent(state);
  drawCards(state, 5);
  state.log = keeper.name + ' slides the ledger across the table. “' + keeper.taunt + '”';
  return state;
}

function resetChain(state) {
  state.chain = { suit: null, count: 0 };
  state.suitsThisTurn = [];
  state.balancedDone = false;
}

function rollIntent(state) {
  const drawn = drawIntent(state.rng, state.enemy.keeper, state.enemy.intentBag, state.enemy.lastIntentKind);
  state.enemy.intentBag = drawn.bag;
  state.enemy.intent = drawn.move;
  state.enemy.lastIntentKind = drawn.move.kind;
}

export function drawCards(state, count) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (state.drawPile.length === 0) {
      if (state.discardPile.length === 0) break;
      state.drawPile = shuffleInPlace(state.rng, state.discardPile);
      state.discardPile = [];
    }
    if (state.hand.length >= 8) break;
    state.hand.push(state.drawPile.pop());
    drawn++;
  }
  return drawn;
}

function hurtEnemy(state, amount, events) {
  const blocked = Math.min(state.enemy.block, amount);
  state.enemy.block -= blocked;
  const dealt = amount - blocked;
  state.enemy.hp = Math.max(0, state.enemy.hp - dealt);
  state.stats.dealt += dealt;
  state.score += dealt * 10;
  events.push({ type: 'damage', who: 'enemy', amount: dealt, blocked });
  return dealt;
}

function hurtPlayer(state, amount, events) {
  const blocked = Math.min(state.player.block, amount);
  state.player.block -= blocked;
  const taken = amount - blocked;
  state.player.hp = Math.max(0, state.player.hp - taken);
  state.stats.taken += taken;
  state.stats.blocked += blocked;
  events.push({ type: 'damage', who: 'player', amount: taken, blocked });
  return taken;
}

function gainBlock(state, amount, events) {
  state.player.block += amount;
  state.score += amount * 2;
  events.push({ type: 'block', who: 'player', amount });
}

function healPlayer(state, amount, events) {
  const healed = Math.min(state.player.maxHp - state.player.hp, amount);
  state.player.hp += healed;
  events.push({ type: 'heal', who: 'player', amount: healed });
  return healed;
}

// Play the card at handIndex. Returns events, or null if it cannot be played.
export function playCard(state, handIndex) {
  if (state.screen !== 'battle' || state.busy) return null;
  const instance = state.hand[handIndex];
  if (!instance) return null;
  const def = cardDef(instance.id);
  if (def.cost > state.player.energy) return null;

  const events = [];
  state.player.energy -= def.cost;
  state.hand.splice(handIndex, 1);
  state.stats.cardsPlayed++;

  // Chain bookkeeping: wild continues whatever chain is burning.
  const chainSuit = def.suit === 'wild' ? (state.chain.suit || 'wild') : def.suit;
  if (def.suit === 'curse') {
    // A soggy page neither feeds nor breaks the chain.
  } else if (chainSuit === state.chain.suit) {
    state.chain.count++;
  } else {
    state.chain = { suit: chainSuit, count: 1 };
  }
  const bonus = Math.max(0, state.chain.count - 1);
  if (state.chain.count > state.stats.maxChain) state.stats.maxChain = state.chain.count;
  if (bonus > 0) {
    state.score += bonus * 15;
    events.push({ type: 'chain', count: state.chain.count, bonus, suit: state.chain.suit });
  }

  const power = def.value + bonus;
  switch (def.kind) {
    case 'damage': hurtEnemy(state, power, events); break;
    case 'kindle':
      hurtEnemy(state, power, events);
      if (state.chain.count >= 2) { state.player.energy += 1; events.push({ type: 'oil', amount: 1 }); }
      break;
    case 'block': gainBlock(state, power, events); break;
    case 'draw-block': drawCards(state, 2); gainBlock(state, power, events); break;
    case 'heal': healPlayer(state, power, events); break;
    case 'weaken':
      hurtEnemy(state, power, events);
      state.weak += 1;
      events.push({ type: 'weaken', amount: 3 });
      break;
    case 'damage-draw': hurtEnemy(state, power, events); drawCards(state, 1); break;
    case 'damage-draw2': hurtEnemy(state, power, events); drawCards(state, 2); break;
    case 'oil-draw':
      state.player.energy += 1; drawCards(state, 1);
      events.push({ type: 'oil', amount: 1 });
      break;
    case 'double-hit':
      hurtEnemy(state, power, events);
      if (state.enemy.hp > 0) hurtEnemy(state, power, events);
      break;
    case 'block-draw': gainBlock(state, power, events); drawCards(state, 1); break;
    case 'damage-block': hurtEnemy(state, power, events); gainBlock(state, 5 + bonus, events); break;
    case 'block-heal': gainBlock(state, power, events); healPlayer(state, 4 + bonus, events); break;
    case 'oath': hurtEnemy(state, power, events); gainBlock(state, power, events); break;
    case 'chain-blast': hurtEnemy(state, def.value + 4 * state.chain.count + bonus, events); break;
    case 'heal-damage': healPlayer(state, power, events); hurtEnemy(state, 8 + bonus, events); break;
    case 'curse':
      drawCards(state, 1);
      events.push({ type: 'curse-wrung' });
      break;
    default: break;
  }

  if (def.kind !== 'curse') state.discardPile.push(instance);

  // Balanced ledger: three different real suits in one turn.
  if (def.suit !== 'wild' && def.suit !== 'curse' && !state.suitsThisTurn.includes(def.suit)) {
    state.suitsThisTurn.push(def.suit);
  }
  if (!state.balancedDone && state.suitsThisTurn.length >= 3 && state.enemy.hp > 0) {
    state.balancedDone = true;
    state.stats.balanced++;
    state.player.energy += 1;
    drawCards(state, 1);
    state.score += 60;
    events.push({ type: 'balanced' });
    state.log = 'Three suits in one turn — the ledger balances! +1 oil, draw a page.';
  } else {
    state.log = 'You play ' + def.name + (bonus > 0 ? ' — Chain ×' + state.chain.count + ' adds +' + bonus + ' power.' : '.');
  }

  if (state.enemy.hp <= 0) finishBattle(state, true, events);
  return events;
}

function finishBattle(state, won, events) {
  if (won) {
    const bonus = 400 + state.player.hp * 10 + state.level * 250;
    state.score += bonus;
    events.push({ type: 'keeper-down', bonus });
    if (state.level >= KEEPERS.length - 1) {
      state.screen = 'win';
      state.log = state.enemy.keeper.yieldLine;
    } else {
      state.screen = 'reward';
      state.rewardChoices = pickDistinct(state.rng, REWARD_POOL, 3);
      state.log = state.enemy.keeper.yieldLine;
    }
  } else {
    state.screen = 'loss';
    state.log = 'The lantern gutters… and goes dark.';
    events.push({ type: 'player-down' });
  }
}

// The keeper acts on its telegraphed intent, then a fresh turn begins.
export function endTurn(state) {
  if (state.screen !== 'battle' || state.busy) return null;
  const events = [];
  const enemy = state.enemy;
  const intent = enemy.intent;
  enemy.block = 0; // last guard expires as the keeper moves
  const hitScale = state.difficulty.keeperHit;
  const hit = Math.max(0, Math.round((intent.value + enemy.strength) * hitScale) - state.weak * 3);

  switch (intent.kind) {
    case 'strike':
    case 'heavy':
      hurtPlayer(state, hit, events);
      state.log = enemy.keeper.name + ' lands ' + (intent.kind === 'heavy' ? 'a heavy blow' : 'a strike') + ' for ' + hit + '.';
      break;
    case 'guard':
      enemy.block += intent.value;
      events.push({ type: 'block', who: 'enemy', amount: intent.value });
      state.log = enemy.keeper.name + ' seals the vault: +' + intent.value + ' block.';
      break;
    case 'drain': {
      hurtPlayer(state, hit, events);
      const healed = Math.min(enemy.maxHp - enemy.hp, hit);
      enemy.hp += healed;
      events.push({ type: 'heal', who: 'enemy', amount: healed });
      state.log = enemy.keeper.name + ' drains ' + hit + ' and mends ' + healed + '.';
      break;
    }
    case 'rage':
      enemy.strength += intent.value;
      events.push({ type: 'rage', amount: intent.value });
      state.log = enemy.keeper.name + ' stokes the rage: +' + intent.value + ' strength.';
      break;
    case 'hex':
      for (let i = 0; i < intent.value; i++) state.discardPile.push(makeInstance('soggy-page'));
      events.push({ type: 'hex', amount: intent.value });
      state.log = enemy.keeper.name + ' soaks ' + intent.value + ' page' + (intent.value > 1 ? 's' : '') + ' in your discard pile.';
      break;
    default: break;
  }
  state.weak = 0;
  state.stats.turns++;

  if (state.player.hp <= 0) {
    finishBattle(state, false, events);
    return events;
  }

  // Fresh turn: block fades, oil refills, hand is redrawn.
  state.turn++;
  state.player.block = 0;
  state.player.energy = state.player.maxEnergy;
  state.discardPile.push(...state.hand);
  state.hand = [];
  resetChain(state);
  rollIntent(state);
  drawCards(state, 5);
  events.push({ type: 'new-turn', turn: state.turn });
  return events;
}

export function chooseReward(state, cardId) {
  if (state.screen !== 'reward') return null;
  if (cardId) state.deckList.push(cardId);
  const healed = Math.min(state.player.maxHp - state.player.hp, Math.ceil(state.player.maxHp * 0.3));
  state.player.hp += healed;
  startBattle(state, state.level + 1);
  state.log = 'You ink ' + (cardId ? cardDef(cardId).name : 'nothing') + ' into your deck and mend ' + healed + '. '
    + state.enemy.keeper.name + ' awaits.';
  return healed;
}

export function chainBonus(state) {
  return Math.max(0, state.chain.count - 1);
}

export { CARD_CATALOG };
