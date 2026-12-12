// Combat engine: turns, energy, drawing, damage and enemy intents.
const S = {
  hp: 70, maxHp: 70, gold: 99, block: 0, plated: 0, thorns: 0,
  energy: 3, maxEnergy: 3, drawPenalty: 0,
  deck: [], hand: [], discard: [], exhaust: [],
  enemies: [], row: 0, phase: "combat", log: [], shake: null,
};
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function logLine(text) {
  S.log.unshift(text);
  S.log = S.log.slice(0, 6);
}
function drawCards(n) {
  for (let k = 0; k < n; k++) {
    if (!S.deck.length) {
      if (!S.discard.length) return;
      S.deck = shuffle(S.discard.splice(0));
      logLine("Discard shuffled back into the deck.");
    }
    if (S.hand.length < 10) S.hand.push(S.deck.pop());
  }
}
function damageEnemy(enemy, amount, source) {
  let left = amount;
  const absorbed = Math.min(enemy.block, left);
  enemy.block -= absorbed; left -= absorbed;
  enemy.hp -= left;
  S.shake = enemy.name;
  logLine(`${source} hits ${enemy.name} for ${left}` +
          (absorbed ? ` (${absorbed} blocked)` : "") + ".");
  if (enemy.hp <= 0) logLine(`${enemy.name} is filed away. ☠`);
}
function damagePlayer(amount, source) {
  let left = amount;
  const absorbed = Math.min(S.block, left);
  S.block -= absorbed; left -= absorbed;
  S.hp -= left;
  logLine(`${source} hits you for ${left}` +
          (absorbed ? ` (${absorbed} blocked)` : "") + ".");
  if (S.hp <= 0) { S.hp = 0; S.phase = "dead"; }
}
function livingEnemies() { return S.enemies.filter(e => e.hp > 0); }
function playCard(handIndex, targetIndex) {
  if (S.phase !== "combat") return;
  const id = S.hand[handIndex];
  if (!id) return;
  const card = cardDef(id);
  if (card.cost > S.energy) { logLine("Not enough energy ⚡"); render(); return; }
  const targets = livingEnemies();
  if (!targets.length) return;
  const target = targets[Math.min(targetIndex || 0, targets.length - 1)];
  S.energy -= card.cost;
  S.hand.splice(handIndex, 1);
  if (card.dmg) {
    const hits = card.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (card.all) targets.forEach(e => damageEnemy(e, card.dmg, card.name));
      else if (target.hp > 0) damageEnemy(target, card.dmg, card.name);
    }
    if (card.goldOnKill && target.hp <= 0) {
      S.gold += card.goldOnKill;
      logLine(`Audit bonus: +${card.goldOnKill} gold 🪙`);
    }
  }
  if (card.block) { S.block += card.block; logLine(`+${card.block} Block 🛡`); }
  if (card.poison) { target.poison += card.poison; logLine(`${target.name} poisoned ${card.poison} ☠`); }
  if (card.energy) { S.energy += card.energy; logLine(`+${card.energy} Energy ⚡`); }
  if (card.heal) { S.hp = Math.min(S.maxHp, S.hp + card.heal); logLine(`Healed ${card.heal} ❤`); }
  if (card.plated) { S.plated += card.plated; logLine(`Plated ${S.plated}: block each turn.`); }
  if (card.thorns) { S.thorns += card.thorns; logLine(`Counter-signature ready: ${S.thorns} back.`); }
  if (card.draw) drawCards(card.draw);
  (card.exhaust ? S.exhaust : S.discard).push(id);
  checkCombatEnd();
  render();
}
function startPlayerTurn(first) {
  S.energy = S.maxEnergy;
  S.block = first ? 0 : S.plated;
  const n = Math.max(1, 5 - S.drawPenalty);
  S.drawPenalty = 0;
  drawCards(n);
  logLine(first ? "Your turn — play cards, then End Turn." : "New turn: energy refilled ⚡");
}
function endTurn() {
  if (S.phase !== "combat") return;
  S.discard.push(...S.hand.splice(0));
  for (const enemy of livingEnemies()) {
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      logLine(`Poison ticks ${enemy.poison} on ${enemy.name} ☠`);
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) { logLine(`${enemy.name} melts into ink. ☠`); continue; }
    }
    const intent = currentIntent(enemy);
    enemy.intentIndex++;
    if (intent.kind === "attack") {
      damagePlayer(intent.value + enemy.strength, enemy.name);
      if (S.thorns > 0 && enemy.hp > 0) {
        damageEnemy(enemy, S.thorns, "Counter-Signature");
        S.thorns = 0;
      }
    } else if (intent.kind === "defend") {
      enemy.block += intent.value;
      logLine(`${enemy.name} gains ${intent.value} Block 🛡`);
    } else if (intent.kind === "buff") {
      enemy.strength += intent.value;
      logLine(`${enemy.name} sharpens: +${intent.value} strength ⬆`);
    } else if (intent.kind === "debuff") {
      S.drawPenalty += intent.value;
      logLine(`${enemy.name} dusts your ledger: draw less next turn 🌀`);
    }
    if (S.phase === "dead") break;
  }
  if (S.phase !== "dead" && !checkCombatEnd()) startPlayerTurn(false);
  render();
}
function checkCombatEnd() {
  if (S.phase === "combat" && livingEnemies().length === 0) {
    const wasBoss = S.enemies.some(e => e.boss);
    S.phase = wasBoss ? "won" : "reward";
    S.gold += wasBoss ? 0 : 18 + S.row * 6;
    logLine(wasBoss ? "The Warden's ledger closes. You win! 🏆"
                    : "Room cleared! Choose a card reward.");
    return true;
  }
  return false;
}
function enterRoom(row, room) {
  S.row = row;
  S.block = 0; S.plated = 0; S.thorns = 0;
  S.discard.push(...S.hand.splice(0));
  if (room.kind === "rest") {
    const healed = Math.min(24, S.maxHp - S.hp);
    S.hp += healed;
    S.phase = "map";
    logLine(`You rest by a brazier: +${healed} HP ❤`);
  } else if (room.kind === "treasure") {
    S.gold += 45;
    S.phase = "reward";
    logLine("Cache opened: +45 gold 🪙 and a card.");
  } else {
    S.enemies = [makeEnemy(room.enemy)];
    if (room.extra) S.enemies.push(makeEnemy(room.extra));
    S.phase = "combat";
    startPlayerTurn(true);
    logLine(`${roomName(room.kind)}: ${S.enemies.map(e => e.name).join(" + ")}`);
  }
  render();
}
function newRun() {
  Object.assign(S, { hp: 70, gold: 99, block: 0, plated: 0, thorns: 0,
    energy: 3, drawPenalty: 0, hand: [], discard: [], exhaust: [],
    enemies: [], row: 0, phase: "combat", log: [] });
  S.deck = shuffle([...STARTER_DECK]);
  enterRoom(0, MAP_ROWS[0][0]);
}
