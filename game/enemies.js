// Enemy definitions: art, health and telegraphed intent patterns.
const ENEMIES = {
  imp:    { name: "Receipt Imp", art: "👺", hp: 28,
            intents: [ {kind:"attack", value:6, label:"⚔ Attack 6"},
                       {kind:"attack", value:8, label:"⚔ Attack 8"},
                       {kind:"buff", value:2, label:"⬆ Sharpen +2"} ] },
  moth:   { name: "Margin Moth", art: "🦋", hp: 22,
            intents: [ {kind:"attack", value:5, label:"⚔ Attack 5"},
                       {kind:"debuff", value:1, label:"🌀 Dust: -1 draw"},
                       {kind:"attack", value:9, label:"⚔ Attack 9"} ] },
  golem:  { name: "Vault Golem", art: "🗿", hp: 46,
            intents: [ {kind:"defend", value:10, label:"🛡 Guard 10"},
                       {kind:"attack", value:11, label:"⚔ Slam 11"},
                       {kind:"attack", value:7, label:"⚔ Attack 7"} ] },
  warden: { name: "The Ledger Warden", art: "👹", hp: 95, boss: true,
            intents: [ {kind:"attack", value:12, label:"⚔ Audit Slam 12"},
                       {kind:"buff", value:3, label:"⬆ Compound +3"},
                       {kind:"attack", value:16, label:"⚔ Final Notice 16"},
                       {kind:"defend", value:14, label:"🛡 Seal 14"} ] },
};
function makeEnemy(id) {
  const d = ENEMIES[id];
  return { id, name: d.name, art: d.art, boss: !!d.boss,
           hp: d.hp, maxHp: d.hp, block: 0, poison: 0,
           strength: 0, intentIndex: 0, intents: d.intents };
}
function currentIntent(enemy) {
  return enemy.intents[enemy.intentIndex % enemy.intents.length];
}
