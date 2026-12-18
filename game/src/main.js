// Lantern Ledger — entry point. Wires the engine to the table, handles
// mouse and keyboard, sequences the keeper's turn, and sets up the
// deterministic ?shot= scenes used for screenshots.

import { createRun, startBattle, playCard, endTurn, chooseReward } from './engine.js';
import { cardDef } from './cards.js';
import { createAudio } from './audio.js';
import { createFx } from './fx.js';
import {
  renderTable, renderHand, cardElement,
  titleHtml, helpHtml, rewardHtml, winHtml, lossHtml,
} from './render.js';

const $ = (id) => document.getElementById(id);
const els = {
  stage: $('stage'), overlay: $('overlay'), hand: $('hand'), endTurn: $('btn-end-turn'),
  hudLevel: $('hud-level'), hudTurn: $('hud-turn'), hudScore: $('hud-score'),
  enemyPortrait: $('enemy-portrait'), enemyName: $('enemy-name'), enemyTitle: $('enemy-title'),
  enemyHpFill: $('enemy-hp-fill'), enemyHpText: $('enemy-hp-text'),
  enemyBlock: $('enemy-block'), enemyStrength: $('enemy-strength'),
  intentIcon: $('intent-icon'), intentText: $('intent-text'), intentHint: $('intent-hint'),
  enemyHand: $('enemy-hand'),
  playerHpFill: $('player-hp-fill'), playerHpText: $('player-hp-text'), playerBlock: $('player-block'),
  energyOrbs: $('energy-orbs'), energyText: $('energy-text'),
  deckCount: $('deck-count'), discardCount: $('discard-count'),
  logLine: $('log-line'), chainPips: $('chain-pips'), chainText: $('chain-text'),
  balancedMeter: $('balanced-meter'),
};

const audio = createAudio();
const fx = createFx($('fx-layer'), els.stage);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7) || 7;

let state = createRun(seed, 'standard');
let helpOpen = false;
let bestScore = 0;
try { bestScore = Number(localStorage.getItem('lantern-ledger-best') || 0) || 0; } catch (err) { bestScore = 0; }

function saveBest() {
  if (state.score > bestScore) {
    bestScore = state.score;
    try { localStorage.setItem('lantern-ledger-best', String(bestScore)); } catch (err) { /* private mode */ }
  }
}

function fitStage() {
  if (shot) { els.stage.style.transform = 'none'; return; }
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  els.stage.style.transform = 'scale(' + scale + ')';
}
window.addEventListener('resize', fitStage);
fitStage();

// Decorative hanging lanterns along the top of the archive.
(function hangLanterns() {
  const wrap = $('lanterns');
  const spots = [[16, 300], [1236, 300], [16, 470], [1236, 470]];
  spots.forEach(([x, y], i) => {
    const lantern = document.createElement('div');
    lantern.className = 'lantern';
    lantern.style.left = x + 'px';
    lantern.style.top = y + 'px';
    lantern.style.animationDelay = (i * 0.7) + 's';
    wrap.appendChild(lantern);
  });
  $('brand-flame').textContent = '✦';
})();

function render() {
  renderTable(state, els);
  renderHand(state, els, onPlayCard);
  renderOverlay();
}

function renderOverlay() {
  if (helpOpen) {
    els.overlay.className = '';
    els.overlay.innerHTML = helpHtml();
    return;
  }
  if (state.screen === 'battle') {
    els.overlay.className = 'hidden';
    els.overlay.innerHTML = '';
    return;
  }
  els.overlay.className = state.screen === 'title' ? 'light' : '';
  if (state.screen === 'title') els.overlay.innerHTML = titleHtml(state, bestScore);
  else if (state.screen === 'reward') {
    els.overlay.innerHTML = rewardHtml(state);
    const row = $('reward-row');
    state.rewardChoices.forEach((id, i) => {
      const el = cardElement({ uid: -1 - i, id }, { tilt: (i - 1) * 2.5, keyHint: String(i + 1) });
      el.addEventListener('click', () => onChooseReward(id));
      row.appendChild(el);
    });
  } else if (state.screen === 'win') els.overlay.innerHTML = winHtml(state, bestScore);
  else if (state.screen === 'loss') els.overlay.innerHTML = lossHtml(state);
}

function soundForEvents(events, suit) {
  for (const ev of events) {
    if (ev.type === 'damage' && ev.who === 'enemy' && ev.amount > 0) audio.play('hit', ev.amount >= 10);
    else if (ev.type === 'damage' && ev.who === 'player' && ev.amount > 0) audio.play('hurt');
    else if (ev.type === 'block') audio.play('block');
    else if (ev.type === 'heal' && ev.amount > 0) audio.play('heal');
    else if (ev.type === 'chain') audio.play('chain', ev.count);
    else if (ev.type === 'balanced') audio.play('balanced');
    else if (ev.type === 'keeper-down') audio.play('bell');
  }
  if (suit) audio.play('playCard', suit);
}

function afterAction(events) {
  fx.playEvents(events);
  if (state.screen === 'win') { saveBest(); audio.play('win'); fx.burst(640, 300, '#ffd98f', 40); }
  if (state.screen === 'loss') { saveBest(); audio.play('loss'); }
  render();
}

function onPlayCard(index, el) {
  audio.unlock();
  const instance = state.hand[index];
  if (!instance) return;
  const def = cardDef(instance.id);
  if (def.cost > state.player.energy || state.screen !== 'battle' || state.busy) {
    audio.play('click');
    return;
  }
  if (el) el.classList.add('played-flash');
  const events = playCard(state, index);
  if (!events) return;
  soundForEvents(events, def.suit);
  setTimeout(() => afterAction(events), el ? 190 : 0);
}

function onEndTurn() {
  audio.unlock();
  if (state.screen !== 'battle' || state.busy) return;
  state.busy = true;
  renderHand(state, els, onPlayCard);
  audio.play('bell');
  setTimeout(() => {
    state.busy = false;
    const events = endTurn(state);
    if (!events) { render(); return; }
    soundForEvents(events);
    afterAction(events);
    if (state.screen === 'battle') audio.play('deal');
  }, shot ? 0 : 620);
}

function onChooseReward(cardId) {
  audio.unlock();
  audio.play('balanced');
  chooseReward(state, cardId);
  render();
  audio.play('deal');
}

function newRun() {
  audio.unlock();
  const difficultyKey = state.difficultyKey;
  state = createRun((Math.random() * 1e9) | 0, difficultyKey);
  startBattle(state, 0);
  helpOpen = false;
  render();
  audio.play('deal');
}

els.endTurn.addEventListener('click', onEndTurn);
$('btn-help').addEventListener('click', () => { helpOpen = !helpOpen; renderOverlay(); });
$('btn-restart').addEventListener('click', newRun);
$('btn-mute').addEventListener('click', (event) => {
  const muted = audio.toggleMute();
  event.currentTarget.textContent = muted ? '♪ Muted' : '♪ Sound';
});
els.overlay.addEventListener('click', (event) => {
  const diffBtn = event.target.closest('[data-diff]');
  if (diffBtn) {
    state.difficultyKey = diffBtn.dataset.diff;
    audio.play('click');
    renderOverlay();
    return;
  }
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'play') newRun();
  else if (action === 'help') { helpOpen = true; renderOverlay(); }
  else if (action === 'close-help') { helpOpen = false; renderOverlay(); }
  else if (action === 'skip-reward') onChooseReward(null);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') { helpOpen = !helpOpen; renderOverlay(); return; }
  if (key === 'm') { $('btn-mute').click(); return; }
  if (helpOpen) {
    if (key === 'escape' || key === 'enter' || key === ' ') { helpOpen = false; renderOverlay(); }
    return;
  }
  if (state.screen === 'title' || state.screen === 'win' || state.screen === 'loss') {
    if (key === 'enter' || key === ' ' || key === 'r') { event.preventDefault(); newRun(); }
    return;
  }
  if (state.screen === 'reward') {
    const n = Number(key);
    if (n >= 1 && n <= state.rewardChoices.length) onChooseReward(state.rewardChoices[n - 1]);
    return;
  }
  if (key === 'r') { newRun(); return; }
  if (key === ' ' || key === 'enter') { event.preventDefault(); onEndTurn(); return; }
  const n = Number(key);
  if (n >= 1 && n <= state.hand.length) {
    onPlayCard(n - 1, els.hand.children[n - 1]);
  }
});

// ---- deterministic screenshot scenes -------------------------------------
function setHand(ids) {
  state.hand = ids.map((id, i) => ({ uid: 9000 + i, id }));
}

function setupShot(name) {
  document.body.classList.add('shot');
  state = createRun(seed, 'standard');
  startBattle(state, 0);
  if (name === 'cover') {
    // Title over a live table: hand, keeper and intent all visible.
    setHand(['cinder-arc', 'ripple-guard', 'quick-trim', 'granite-margin', 'spark-jab']);
    state.screen = 'title';
    state.log = 'Pell the Page slides the ledger across the table…';
  } else if (name === 'play') {
    state.level = 1;
    startBattle(state, 1);
    state.turn = 4;
    state.score = 1240;
    state.enemy.hp = 27;
    state.enemy.block = 0;
    state.enemy.strength = 2;
    state.enemy.intent = { kind: 'heavy', value: 15 };
    state.player.hp = 31;
    state.player.block = 8;
    state.player.energy = 2;
    state.chain = { suit: 'ember', count: 2 };
    state.suitsThisTurn = ['ember', 'tide'];
    setHand(['pyre-ledger', 'spark-jab', 'undertow', 'crosswind', 'vault-seal']);
    state.drawPile = state.drawPile.slice(0, 9);
    state.discardPile = state.discardPile.concat(
      ['spark-jab', 'ripple-guard', 'quick-trim', 'granite-margin', 'cinder-arc', 'mend-wick']
        .map((id, i) => ({ uid: 8000 + i, id })));
    state.log = 'Ember Chain ×2 is burning — one more Ember page adds +2 power. Madame Vesper winds up a heavy blow…';
  } else if (name === 'win') {
    state.level = 2;
    startBattle(state, 2);
    state.enemy.hp = 0;
    state.player.hp = 24;
    state.score = 4860;
    state.stats = { dealt: 146, taken: 38, blocked: 64, cardsPlayed: 41, maxChain: 4, balanced: 5, turns: 17 };
    setHand(['lantern-oath', 'ink-storm', 'gilded-margin', 'tempest-ledger', 'phoenix-ink']);
    state.screen = 'win';
    state.log = 'The Archivist closes the last ledger. The balance is yours.';
  } else if (name === 'loss') {
    state.level = 2;
    startBattle(state, 2);
    state.enemy.hp = 19;
    state.enemy.strength = 3;
    state.player.hp = 0;
    state.score = 2980;
    state.stats = { dealt: 121, taken: 42, blocked: 47, cardsPlayed: 34, maxChain: 3, balanced: 3, turns: 15 };
    setHand(['soggy-page', 'spark-jab', 'ripple-guard', 'soggy-page', 'quick-trim']);
    state.screen = 'loss';
    state.log = 'The lantern gutters… and goes dark.';
  }
  render();
}

if (shot) {
  setupShot(shot);
} else {
  startBattle(state, 0);
  setHand(['cinder-arc', 'ripple-guard', 'quick-trim', 'granite-margin', 'spark-jab']);
  state.screen = 'title';
  render();
}
