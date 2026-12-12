// Rendering and input: hand, enemies with intents, map and overlays.
const $ = id => document.getElementById(id);
let selectedTarget = 0;
function hpBar(hp, max, cls) {
  const pct = Math.max(0, Math.round(100 * hp / max));
  return `<div class="bar ${cls}"><div class="fill" style="width:${pct}%"></div>` +
         `<span>${hp}/${max}</span></div>`;
}
function renderMap() {
  $("map").innerHTML = MAP_ROWS.map((row, r) =>
    `<div class="mapRow">${row.map((room, i) => {
      const state = r < S.row ? "done" : r === S.row ? "here" :
                    (S.phase === "map" && r === S.row + 1) ? "open" : "locked";
      const click = state === "open" ? `onclick="enterRoom(${r}, MAP_ROWS[${r}][${i}])"` : "";
      return `<button class="node ${state}" ${click} title="${roomName(room.kind)}">` +
             `${room.icon}<small>${room.label}</small></button>`;
    }).join('<span class="path">─</span>')}</div>` +
    (r < MAP_ROWS.length - 1 ? '<div class="vpath">│</div>' : "")
  ).join("");
}
function renderEnemies() {
  const living = livingEnemies();
  $("enemyZone").innerHTML = S.enemies.map((e, i) => {
    const intent = currentIntent(e);
    const dead = e.hp <= 0;
    return `<div class="enemy ${dead ? "dead" : ""} ${S.shake === e.name ? "shake" : ""}"
        onclick="selectedTarget=${living.indexOf(e)};render()">
      <div class="intent" title="Enemy intent">${dead ? "☠ defeated" :
        intent.label + (intent.kind === "attack" && e.strength ? ` (+${e.strength})` : "")}</div>
      <div class="art">${e.art}</div>
      <div class="ename">${e.name}${e.boss ? " 👑" : ""}</div>
      ${hpBar(Math.max(0, e.hp), e.maxHp, "enemyHp")}
      <div class="badges">${e.block ? `🛡 ${e.block} ` : ""}${e.poison ? `☠ ${e.poison} ` : ""}` +
      `${e.strength ? `⬆ ${e.strength}` : ""}${i === selectedTarget && !dead ? " 🎯 target" : ""}</div>
    </div>`;
  }).join("") || '<div class="noEnemy">Choose your next room on the map 🗺</div>';
  S.shake = null;
}
function renderHand() {
  $("hand").innerHTML = S.hand.map((id, i) => {
    const c = cardDef(id);
    const afford = c.cost <= S.energy && S.phase === "combat";
    return `<button class="card ${c.rarity} ${afford ? "" : "dim"}"
        onclick="playCard(${i}, selectedTarget)" title="Play (key ${i + 1})">
      <span class="cost">${c.cost}⚡</span>
      <span class="cicon">${c.icon}</span>
      <span class="cname">${c.name}</span>
      <span class="ctype">${c.type} · ${c.rarity}</span>
      <span class="ctext">${c.text}</span>
      <span class="key">${i + 1}</span></button>`;
  }).join("");
}
function renderOverlay() {
  const ov = $("overlay");
  if (S.phase === "reward") {
    const picks = shuffle([...REWARD_POOL]).slice(0, 3);
    ov.className = "";
    ov.innerHTML = `<div class="panel"><h2>🎁 Card reward — add one to your deck</h2>
      <div class="picks">${picks.map(id => { const c = cardDef(id);
        return `<button class="card big ${c.rarity}" onclick="takeReward('${id}')">
          <span class="cost">${c.cost}⚡</span><span class="cicon">${c.icon}</span>
          <span class="cname">${c.name}</span><span class="ctype">${c.type}</span>
          <span class="ctext">${c.text}</span></button>`; }).join("")}</div>
      <button class="smallbtn" onclick="takeReward(null)">Skip reward</button></div>`;
  } else if (S.phase === "won" || S.phase === "dead") {
    ov.className = "";
    ov.innerHTML = `<div class="panel"><h2>${S.phase === "won"
      ? "🏆 The ledger balances. You win the run!"
      : "☠ Your ledger closes in red ink."}</h2>
      <p>Gold ${S.gold} 🪙 · Deck ${S.deck.length + S.hand.length +
        S.discard.length + S.exhaust.length} cards · Floor ${S.row + 1}</p>
      <button id="againBtn" onclick="newRun()">↻ Start a new run</button></div>`;
  } else {
    ov.className = "hidden";
    ov.innerHTML = "";
  }
}
function takeReward(id) {
  if (id) { S.discard.push(id); logLine(`Added ${cardDef(id).name} to your deck 🂠`); }
  S.phase = "map";
  logLine("Pick a glowing room on the map 🗺");
  render();
}
function render() {
  $("hpStat").textContent = `❤ ${S.hp}/${S.maxHp}`;
  $("goldStat").textContent = `🪙 ${S.gold}`;
  $("floorStat").textContent = `Floor ${S.row + 1} · Ashen Stair`;
  $("energyNow").textContent = S.energy;
  $("deckCount").textContent = S.deck.length;
  $("discardCount").textContent = S.discard.length;
  $("exhaustCount").textContent = S.exhaust.length;
  $("playerBars").innerHTML = hpBar(S.hp, S.maxHp, "playerHp") +
    `<div class="badges">${S.block ? `🛡 Block ${S.block} ` : ""}` +
    `${S.plated ? `⛓ Plated ${S.plated} ` : ""}${S.thorns ? `✍ Counter ${S.thorns}` : ""}</div>`;
  $("banner").textContent = S.phase === "combat"
    ? "Click a card (or press 1–9) · click an enemy to target · E = end turn"
    : S.phase === "map" ? "Room cleared — choose the next room on the map."
    : "";
  $("log").innerHTML = S.log.map(l => `<div>${l}</div>`).join("");
  $("endTurnBtn").disabled = S.phase !== "combat";
  renderMap(); renderEnemies(); renderHand(); renderOverlay();
}
$("endTurnBtn").addEventListener("click", endTurn);
$("restartBtn").addEventListener("click", newRun);
document.addEventListener("keydown", ev => {
  if (ev.key >= "1" && ev.key <= "9") playCard(Number(ev.key) - 1, selectedTarget);
  if (ev.key === "e" || ev.key === "E" || ev.key === "Enter") endTurn();
});
// Screenshot scenes: #map shows the road, #reward the card choice,
// #boss the final fight. Plain load starts a fresh run.
function bootFromHash() {
  newRun();
  const scene = location.hash.replace("#", "");
  if (scene === "reward") { S.enemies.forEach(e => e.hp = 0); checkCombatEnd(); }
  if (scene === "map") { S.phase = "map"; S.row = 1; S.enemies = []; }
  if (scene === "boss") {
    S.deck.push("inferno", "ink", "overdraft");
    enterRoom(4, MAP_ROWS[4][0]);
  }
  render();
}
bootFromHash();
