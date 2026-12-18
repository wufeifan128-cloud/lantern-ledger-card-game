// Table feel: floating numbers, spark bursts and a shake when a blow lands.

export function createFx(layer, stage) {
  function floater(x, y, text, cls) {
    const el = document.createElement('div');
    el.className = 'floater ' + (cls || '');
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1250);
  }

  function burst(x, y, color, count) {
    for (let i = 0; i < (count || 14); i++) {
      const spark = document.createElement('div');
      spark.className = 'spark';
      spark.style.left = x + 'px';
      spark.style.top = y + 'px';
      spark.style.background = color;
      spark.style.boxShadow = '0 0 10px ' + color;
      const angle = Math.random() * Math.PI * 2;
      const dist = 46 + Math.random() * 90;
      spark.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      spark.style.setProperty('--dy', Math.sin(angle) * dist - 34 + 'px');
      layer.appendChild(spark);
      setTimeout(() => spark.remove(), 850);
    }
  }

  function shake() {
    stage.classList.remove('shake');
    void stage.offsetWidth;
    stage.classList.add('shake');
    setTimeout(() => stage.classList.remove('shake'), 450);
  }

  // Anchor points on the 1280x800 stage for each combatant.
  const anchors = {
    enemy: { x: 300, y: 190 },
    player: { x: 300, y: 590 },
    center: { x: 640, y: 400 },
  };

  function playEvents(events) {
    let delay = 0;
    for (const ev of events) {
      const at = delay;
      delay += 130;
      setTimeout(() => {
        if (ev.type === 'damage' && ev.who === 'enemy') {
          floater(anchors.enemy.x, anchors.enemy.y, ev.amount > 0 ? '-' + ev.amount : 'BLOCKED', ev.amount > 0 ? 'hurt' : 'block');
          if (ev.amount >= 10) { burst(anchors.enemy.x, anchors.enemy.y, '#ffb84d', 20); shake(); }
          else if (ev.amount > 0) burst(anchors.enemy.x, anchors.enemy.y, '#ff9a3d', 10);
        } else if (ev.type === 'damage' && ev.who === 'player') {
          floater(anchors.player.x, anchors.player.y, ev.amount > 0 ? '-' + ev.amount : 'BLOCKED', ev.amount > 0 ? 'hurt' : 'block');
          if (ev.amount >= 10) shake();
        } else if (ev.type === 'block') {
          const a = ev.who === 'enemy' ? anchors.enemy : anchors.player;
          floater(a.x + 130, a.y + 40, '⬢ +' + ev.amount, 'block');
        } else if (ev.type === 'heal' && ev.amount > 0) {
          const a = ev.who === 'enemy' ? anchors.enemy : anchors.player;
          floater(a.x + 60, a.y - 30, '♥ +' + ev.amount, 'heal');
        } else if (ev.type === 'chain') {
          floater(anchors.center.x, anchors.center.y - 60, 'CHAIN ×' + ev.count + '  +' + ev.bonus + ' POWER', 'gold');
          burst(anchors.center.x, anchors.center.y - 60, '#ffb84d', 16);
        } else if (ev.type === 'balanced') {
          floater(anchors.center.x, anchors.center.y - 110, '✦ LEDGER BALANCED ✦', 'gold');
          burst(anchors.center.x, anchors.center.y - 110, '#ffd98f', 26);
        } else if (ev.type === 'oil') {
          floater(anchors.player.x + 40, anchors.player.y + 70, '+1 OIL', 'gold');
        } else if (ev.type === 'weaken') {
          floater(anchors.enemy.x + 220, anchors.enemy.y - 40, 'WEAKENED -3', 'block');
        } else if (ev.type === 'rage') {
          floater(anchors.enemy.x, anchors.enemy.y - 70, '▲ +' + ev.amount + ' STRENGTH', 'hurt');
        } else if (ev.type === 'hex') {
          floater(anchors.center.x - 330, anchors.center.y + 90, '≋ SOGGY PAGE ×' + ev.amount, 'block');
        }
      }, at);
    }
  }

  return { floater, burst, shake, playEvents, anchors };
}
