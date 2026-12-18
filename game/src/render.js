// Rendering: builds the table, the fanned hand, keeper portraits and the
// title / reward / victory / defeat screens from engine state.

import { SUITS, cardDef, suitIconSvg } from './cards.js';
import { KEEPERS, describeIntent } from './keepers.js';
import { chainBonus } from './engine.js';

const ROMAN = ['I', 'II', 'III'];

export function keeperPortraitSvg(keeper) {
  const hat = keeper.hat === 'crown'
    ? '<path d="M42 34 L50 14 L62 30 L74 12 L86 30 L98 14 L106 34 Z" fill="#f4c542" stroke="#9a6a1d" stroke-width="2.5"/>'
    : keeper.hat === 'veil'
      ? '<path d="M34 96 Q26 18 74 12 Q122 18 114 96 Q96 78 74 78 Q52 78 34 96 Z" fill="rgba(120,90,200,0.75)"/>'
      : '<path d="M40 40 Q74 6 108 40 L108 48 L40 48 Z" fill="' + keeper.trim + '"/>';
  const hoodBehind = keeper.hat === 'veil' ? hat : '';
  const hatOnTop = keeper.hat === 'veil' ? '' : hat;
  return '<svg viewBox="0 0 148 168" width="132" height="150" aria-hidden="true">'
    + hoodBehind
    + '<circle cx="74" cy="58" r="34" fill="' + keeper.skin + '"/>'
    + hatOnTop
    + '<circle cx="61" cy="58" r="4" fill="#2b2118"/><circle cx="87" cy="58" r="4" fill="#2b2118"/>'
    + '<path d="M60 78 Q74 86 88 78" fill="none" stroke="#2b2118" stroke-width="3" stroke-linecap="round"/>'
    + '<path d="M22 168 Q30 104 74 100 Q118 104 126 168 Z" fill="' + keeper.robe + '"/>'
    + '<path d="M74 100 L62 168 M74 100 L86 168" stroke="' + keeper.trim + '" stroke-width="4" fill="none"/>'
    + '<g><rect x="104" y="112" width="26" height="34" rx="7" fill="#2b2118" stroke="' + keeper.trim + '" stroke-width="3"/>'
    + '<circle cx="117" cy="129" r="8" fill="#ffc46b"/></g>'
    + '</svg>';
}

export function cardElement(instance, opts) {
  const def = cardDef(instance.id);
  const suit = SUITS[def.suit];
  const el = document.createElement('div');
  el.className = 'card' + (def.rare ? ' rare' : '') + (opts && opts.unaffordable ? ' unaffordable' : '');
  el.style.setProperty('--suit', suit.color);
  if (opts && opts.tilt !== undefined) el.style.setProperty('--tilt', opts.tilt + 'deg');
  if (opts && opts.lift !== undefined) el.style.setProperty('--lift', opts.lift + 'px');
  if (opts && opts.dealDelay !== undefined) el.style.setProperty('--deal-delay', opts.dealDelay + 's');
  const powerFace = def.kind.includes('block') || def.kind === 'heal' ? '⬢' + def.value
    : def.kind === 'curse' ? '≋'
    : def.value > 0 ? '⚔' + def.value : '✦';
  el.innerHTML =
    '<div class="suit-band">' + suit.name + '</div>'
    + '<div class="cost">' + def.cost + '</div>'
    + '<div class="art" style="background:radial-gradient(circle at 50% 55%, ' + suit.soft + ', transparent 72%)">'
    + suitIconSvg(def.suit) + '</div>'
    + '<div class="name">' + def.name + '</div>'
    + '<div class="kind">' + (def.rare ? 'RARE PAGE' : def.suit === 'curse' ? 'CURSE' : 'PAGE OF ' + suit.name) + '</div>'
    + '<div class="text">' + def.text + '</div>'
    + '<div class="power">' + powerFace + '</div>'
    + (opts && opts.keyHint ? '<div class="key-hint">' + opts.keyHint + '</div>' : '');
  return el;
}

function setHp(fillEl, textEl, hp, maxHp) {
  fillEl.style.width = Math.max(0, (hp / maxHp) * 100) + '%';
  textEl.textContent = hp + ' / ' + maxHp;
}

export function renderTable(state, els) {
  const enemy = state.enemy;
  els.hudLevel.textContent = 'Keeper ' + ROMAN[state.level] + ' of III · ' + enemy.keeper.name;
  els.hudTurn.textContent = 'Turn ' + state.turn;
  els.hudScore.textContent = 'Ledger ' + state.score.toLocaleString('en-US') + ' pts';
  els.enemyPortrait.innerHTML = keeperPortraitSvg(enemy.keeper);
  els.enemyName.textContent = enemy.keeper.name;
  els.enemyTitle.textContent = enemy.keeper.title;
  setHp(els.enemyHpFill, els.enemyHpText, enemy.hp, enemy.maxHp);
  els.enemyBlock.textContent = '⬢ ' + enemy.block;
  els.enemyBlock.classList.toggle('hidden', enemy.block <= 0);
  els.enemyStrength.textContent = '⚔ +' + enemy.strength;
  els.enemyStrength.classList.toggle('hidden', enemy.strength <= 0);

  const intent = describeIntent(enemy.intent, enemy.strength, state.weak);
  els.intentIcon.textContent = intent.icon;
  els.intentText.textContent = intent.label;
  els.intentHint.textContent = intent.hint;

  els.enemyHand.innerHTML = '';
  for (let i = 0; i < enemy.keeper.handSize; i++) {
    const back = document.createElement('div');
    back.className = 'card-back';
    const mid = (enemy.keeper.handSize - 1) / 2;
    back.style.setProperty('--tilt', ((i - mid) * 5) + 'deg');
    back.style.setProperty('--lift', (Math.abs(i - mid) * 4) + 'px');
    els.enemyHand.appendChild(back);
  }

  setHp(els.playerHpFill, els.playerHpText, state.player.hp, state.player.maxHp);
  els.playerBlock.textContent = '⬢ ' + state.player.block + ' block';
  els.playerBlock.classList.toggle('hidden', state.player.block <= 0);
  let orbs = '';
  const shown = Math.max(state.player.maxEnergy, state.player.energy);
  for (let i = 0; i < shown; i++) {
    orbs += i < state.player.energy ? '◆' : '<span class="spent">◆</span>';
  }
  els.energyOrbs.innerHTML = orbs;
  els.energyText.textContent = state.player.energy + ' / ' + state.player.maxEnergy + ' oil';
  els.deckCount.textContent = state.drawPile.length;
  els.discardCount.textContent = state.discardPile.length;
  els.logLine.textContent = state.log;

  const bonus = chainBonus(state);
  if (state.chain.count > 0) {
    const suit = SUITS[state.chain.suit];
    els.chainPips.textContent = '●'.repeat(Math.min(state.chain.count, 8));
    els.chainPips.style.color = suit.color;
    els.chainText.innerHTML = '<b style="color:' + suit.color + '">' + suit.name + ' Chain ×' + state.chain.count + '</b>'
      + (bonus > 0 ? ' — +' + bonus + ' power on every card. Keep the suit burning!' : ' — play another ' + suit.name + ' page to grow it.');
  } else {
    els.chainPips.textContent = '';
    els.chainText.textContent = 'Play same-suit cards in a row to grow the flame: each link adds +1 power.';
  }
  const suitNames = ['ember', 'tide', 'gale', 'stone'];
  els.balancedMeter.innerHTML = state.balancedDone
    ? '✦ <b>Ledger balanced this turn</b> — bonus claimed.'
    : 'Balance the ledger: play 3 different suits this turn  '
      + suitNames.map((s) => {
        const done = state.suitsThisTurn.includes(s);
        return '<span style="color:' + SUITS[s].color + ';opacity:' + (done ? '1' : '0.35') + '">● ' + SUITS[s].name + (done ? ' ✓' : '') + '</span>';
      }).join(' &nbsp; ');
}

export function renderHand(state, els, onPlay) {
  els.hand.innerHTML = '';
  const n = state.hand.length;
  state.hand.forEach((instance, i) => {
    const def = cardDef(instance.id);
    const mid = (n - 1) / 2;
    const el = cardElement(instance, {
      tilt: (i - mid) * 3.2,
      lift: Math.abs(i - mid) * 7,
      dealDelay: i * 0.07,
      unaffordable: def.cost > state.player.energy || state.screen !== 'battle',
      keyHint: String(i + 1),
    });
    el.title = def.name + ' — cost ' + def.cost + ' oil';
    el.addEventListener('click', () => onPlay(i, el));
    els.hand.appendChild(el);
  });
  els.endTurn.disabled = state.screen !== 'battle' || state.busy;
}

function statsGrid(state) {
  const s = state.stats;
  const boxes = [
    [state.score.toLocaleString('en-US'), 'LEDGER POINTS'],
    [s.dealt, 'DAMAGE DEALT'],
    [s.blocked, 'DAMAGE BLOCKED'],
    ['×' + Math.max(1, s.maxChain), 'LONGEST CHAIN'],
    [s.balanced, 'LEDGERS BALANCED'],
    [s.cardsPlayed, 'PAGES PLAYED'],
  ];
  return '<div class="stats-grid">' + boxes.map(
    (b) => '<div class="stat-box"><div class="v">' + b[0] + '</div><div class="k">' + b[1] + '</div></div>',
  ).join('') + '</div>';
}

export function suitLegendHtml() {
  return '<div class="suit-legend">' + ['ember', 'tide', 'gale', 'stone'].map(
    (key) => '<span style="color:' + SUITS[key].color + '">' + suitIconSvg(key) + SUITS[key].blurb + '</span>',
  ).join('') + '</div>';
}

export function titleHtml(state, bestScore) {
  const diffs = ['cozy', 'standard', 'brutal'].map((key) =>
    '<button class="diff-btn' + (state.difficultyKey === key ? ' selected' : '') + '" data-diff="' + key + '">'
    + key[0].toUpperCase() + key.slice(1) + '</button>').join('');
  return '<div class="panel title-panel">'
    + '<div class="game-title">LANTERN<br>LEDGER</div>'
    + '<div class="game-subtitle">A card duel of ink, oil and chains — out-read three keepers of the night archive.</div>'
    + suitLegendHtml()
    + '<p class="title-rules">Each turn you hold <b>5 pages</b> and <b>3 lantern oil ◆</b>. The keeper shows its '
    + '<b>next intent</b> — block it, weaken it, or race it. Play <b>same-suit cards in a row</b> to grow a '
    + '<b>Chain</b> (+1 power per link), or touch <b>three suits in one turn</b> to balance the ledger for bonus oil. '
    + 'Beat a keeper, ink a new page into your deck, and face the next shelf.</p>'
    + '<div class="difficulty-row">' + diffs + '</div>'
    + '<button class="big-btn" data-action="play">▶ &nbsp;OPEN THE LEDGER</button>'
    + '<button class="ghost-btn" data-action="help">How to play</button>'
    + (bestScore > 0 ? '<div class="best-line">Best ledger so far: ' + bestScore.toLocaleString('en-US') + ' pts</div>' : '')
    + '</div>';
}

export function helpHtml() {
  return '<div class="panel"><div class="help-panel">'
    + '<h2>How to play Lantern Ledger</h2>'
    + '<p>You are the Night Clerk. Three keepers guard the shelves; reduce each keeper to <b>0 ♥</b> before your own lantern dies.</p>'
    + '<ul>'
    + '<li><b>Oil ◆</b> pays card costs (top-left orb). You refill to 3 each turn; Gale pages make more.</li>'
    + '<li><b>Intent:</b> the keeper\'s next move is always shown. <b>⚔ Strike</b> hurts, <b>⬢ Guard</b> walls up, '
    + '<b>♥ Drain</b> mends it, <b>▲ Rage</b> strengthens it, <b>≋ Soak</b> clogs your deck with Soggy Pages.</li>'
    + '<li><b>Chain:</b> same-suit cards back to back. Link 2 adds +1 power, link 3 adds +2, and so on — to damage, block and healing alike. Switching suit restarts the chain. The purple Lantern suit is wild.</li>'
    + '<li><b>Balanced ledger:</b> play three different suits in one turn for +1 oil, a drawn page and 60 pts. Once per turn — it fights against chasing a long Chain, so pick per hand.</li>'
    + '<li><b>Block ⬢</b> absorbs damage, then fades at the start of your next turn. Your hand is discarded and redrawn each turn; when the deck runs out the discard is shuffled back in.</li>'
    + '<li>After each keeper, <b>choose 1 of 3 pages</b> to add to your deck and mend 30% of your health.</li>'
    + '<li><b>Keys:</b> 1–7 play a card · Space end turn · H rules · M mute · R restart. Mouse works everywhere too.</li>'
    + '</ul>'
    + '<div style="text-align:center"><button class="big-btn" data-action="close-help">BACK TO THE TABLE</button></div>'
    + '</div></div>';
}

export function rewardHtml(state) {
  return '<div class="panel">'
    + '<div class="end-title" style="font-size:56px">KEEPER YIELDS</div>'
    + '<div class="end-line">' + state.log + '</div>'
    + '<p class="title-rules">Ink one page into your deck — it stays for the shelves ahead. You also mend 30% of your health.</p>'
    + '<div class="reward-row" id="reward-row"></div>'
    + '<button class="ghost-btn" data-action="skip-reward">Skip — keep the deck lean</button>'
    + '</div>';
}

export function winHtml(state, bestScore) {
  return '<div class="panel">'
    + '<div class="end-title">✦ THE LEDGER<br>BALANCES ✦</div>'
    + '<div class="end-line">All three keepers bow. The Archivist stamps the final page: PAID IN FULL.</div>'
    + statsGrid(state)
    + '<button class="big-btn" data-action="play">▶ &nbsp;PLAY AGAIN</button>'
    + (bestScore > 0 ? '<div class="best-line">Best ledger: ' + bestScore.toLocaleString('en-US') + ' pts</div>' : '')
    + '</div>';
}

export function lossHtml(state) {
  const keeper = KEEPERS[state.level];
  return '<div class="panel">'
    + '<div class="end-title dark">THE LANTERN<br>GOES DARK</div>'
    + '<div class="end-line">' + keeper.name + ' closes your ledger at shelf ' + ROMAN[state.level]
    + ' — ' + state.enemy.hp + ' ♥ still unspent. The ink, however, remembers.</div>'
    + statsGrid(state)
    + '<button class="big-btn" data-action="play">▶ &nbsp;RELIGHT &amp; RETRY</button>'
    + '</div>';
}
