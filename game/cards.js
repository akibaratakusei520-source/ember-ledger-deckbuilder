// Card definitions for Ember Ledger: every card the deck can hold.
const CARDS = {
  strike:   { name: "Ember Strike", cost: 1, type: "Attack", icon: "🗡", rarity: "starter",
              text: "Deal 6 damage.", dmg: 6 },
  guard:    { name: "Ledger Guard", cost: 1, type: "Skill", icon: "🛡", rarity: "starter",
              text: "Gain 5 Block.", block: 5 },
  spark:    { name: "Spark Note", cost: 0, type: "Attack", icon: "✨", rarity: "common",
              text: "Deal 3 damage. Draw 1 card.", dmg: 3, draw: 1 },
  ink:      { name: "Poison Ink", cost: 1, type: "Skill", icon: "🖋", rarity: "common",
              text: "Apply 4 Poison. It ticks each enemy turn.", poison: 4 },
  margin:   { name: "Wide Margin", cost: 1, type: "Skill", icon: "📖", rarity: "common",
              text: "Gain 8 Block. Draw 1 card.", block: 8, draw: 1 },
  footnote: { name: "Sharp Footnote", cost: 1, type: "Attack", icon: "📌", rarity: "common",
              text: "Deal 4 damage twice.", dmg: 4, hits: 2 },
  overdraft:{ name: "Overdraft", cost: 0, type: "Skill", icon: "💸", rarity: "uncommon",
              text: "Gain 2 Energy. Exhaust.", energy: 2, exhaust: true },
  audit:    { name: "Full Audit", cost: 2, type: "Attack", icon: "🔍", rarity: "uncommon",
              text: "Deal 14 damage. If it kills, gain 20 gold.", dmg: 14, goldOnKill: 20 },
  binding:  { name: "Iron Binding", cost: 2, type: "Power", icon: "⛓", rarity: "uncommon",
              text: "Gain 4 Block now and at each turn start.", block: 4, plated: 4 },
  inferno:  { name: "Closing Inferno", cost: 3, type: "Attack", icon: "🌋", rarity: "rare",
              text: "Deal 26 damage to ALL enemies.", dmg: 26, all: true },
  phoenix:  { name: "Phoenix Clause", cost: 1, type: "Skill", icon: "🦚", rarity: "rare",
              text: "Heal 7 HP. Draw 2 cards. Exhaust.", heal: 7, draw: 2, exhaust: true },
  counter:  { name: "Counter-Signature", cost: 1, type: "Skill", icon: "✍", rarity: "uncommon",
              text: "Gain 6 Block. Next enemy attack deals 6 back.", block: 6, thorns: 6 },
};
const STARTER_DECK = ["strike","strike","strike","strike","strike",
                      "guard","guard","guard","guard","spark"];
const REWARD_POOL = ["ink","margin","footnote","overdraft","audit",
                     "binding","inferno","phoenix","counter","spark"];
function cardDef(id) { return CARDS[id]; }
